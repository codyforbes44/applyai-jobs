import { handleCORS, corsHeaders } from '../_shared/cors.ts';
import { createSupabaseClient } from '../_shared/supabase-client.ts';
import { isValidEmail, isValidPhone, isValidUUID, hashPII } from '../_shared/utils.ts';
import { successResponse, errorResponse, validationErrorResponse } from '../_shared/responses.ts';
import { validate, ValidationSchema } from '../_shared/validation.ts';

Deno.serve(async (req) => {
  // Handle CORS preflight
  const corsResponse = handleCORS(req);
  if (corsResponse) return corsResponse;

  try {
    const body = await req.json();
    const { email, phone, method, applicationId } = body;

    // Validation
    const errors: Record<string, string> = {};
    
    if (!email && !phone) {
      errors.contact = 'Email or phone is required';
    }
    
    if (email && !isValidEmail(email)) {
      errors.email = 'Invalid email format';
    }
    
    if (phone && !isValidPhone(phone)) {
      errors.phone = 'Invalid phone format';
    }
    
    if (!method || !['email', 'sms'].includes(method)) {
      errors.method = 'Valid verification method required (email or sms)';
    }
    
    if (!applicationId || !isValidUUID(applicationId)) {
      errors.applicationId = 'Valid application ID is required';
    }
    
    if (Object.keys(errors).length > 0) {
      return validationErrorResponse(errors);
    }

    const supabase = createSupabaseClient();

    const contactInfo = method === 'email' ? email : phone;

    // Rate limiting: max 3 codes per contact per hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count: recentAttempts } = await supabase
      .from('application_mfa_verifications')
      .select('*', { count: 'exact', head: true })
      .eq('contact_info', contactInfo)
      .gte('created_at', oneHourAgo);

    if (recentAttempts && recentAttempts >= 3) {
      console.log(`⚠️  Rate limit exceeded for ${contactInfo}`);
      return errorResponse('Too many verification attempts. Please try again in an hour.', 429);
    }

    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash the code before storage using shared utility
    const codeHash = await hashPII(code);

    // Store verification record
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    const { data: verification, error: insertError } = await supabase
      .from('application_mfa_verifications')
      .insert({
        application_id: applicationId,
        contact_info: contactInfo,
        verification_code_hash: codeHash,
        verification_method: method,
        expires_at: expiresAt.toISOString(),
      })
      .select()
      .single();

    if (insertError) {
      console.error('❌ Error creating verification:', insertError);
      return errorResponse('Failed to create verification');
    }

    // Send verification code
    if (method === 'email') {
      console.log(`📧 MFA Email would be sent to ${email}`);
      console.log(`   Code: ${code}`);
      console.log(`   Expires: ${expiresAt.toISOString()}`);
      console.log(`   Verification ID: ${verification.id}`);
      
      // TODO: In production, integrate with email provider (Resend/SendGrid)
      // await emailService.send({
      //   from: 'AI Apply <security@aiapply.com>',
      //   to: [email],
      //   subject: 'Your Application Verification Code',
      //   html: `Your verification code is: ${code}`
      // });
    } else if (method === 'sms') {
      console.log(`📱 MFA SMS would be sent to ${phone}`);
      console.log(`   Code: ${code}`);
      console.log(`   Expires: ${expiresAt.toISOString()}`);
      console.log(`   Verification ID: ${verification.id}`);
      
      // TODO: In production, integrate with SMS provider (Twilio)
      // await smsService.send({
      //   body: `Your AI Apply verification code is: ${code}. Valid for 10 minutes.`,
      //   to: phone
      // });
    }

    console.log(`✅ MFA verification code generated for application ${applicationId}`);

    return successResponse({
      verificationId: verification.id,
      expiresAt: expiresAt.toISOString(),
      // For development only - REMOVE IN PRODUCTION
      devCode: Deno.env.get('ENVIRONMENT') === 'development' ? code : undefined,
    });

  } catch (error) {
    console.error('❌ Error in send-mfa-verification:', error);
    return errorResponse(error);
  }
});
