import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, phone, method, applicationId } = await req.json();

    if (!email && !phone) {
      throw new Error('Email or phone is required');
    }

    if (!method || !['email', 'sms'].includes(method)) {
      throw new Error('Valid verification method required (email or sms)');
    }

    if (!applicationId) {
      throw new Error('Application ID is required');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const contactInfo = method === 'email' ? email : phone;

    // Rate limiting: max 3 codes per contact per hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count: recentAttempts } = await supabase
      .from('application_mfa_verifications')
      .select('*', { count: 'exact', head: true })
      .eq('contact_info', contactInfo)
      .gte('created_at', oneHourAgo);

    if (recentAttempts && recentAttempts >= 3) {
      return new Response(
        JSON.stringify({ error: 'Too many verification attempts. Please try again in an hour.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash the code before storage (simple hash for demo - use bcrypt in production)
    const encoder = new TextEncoder();
    const data = encoder.encode(code);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const codeHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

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
      console.error('Error creating verification:', insertError);
      throw new Error('Failed to create verification');
    }

    // Send verification code
    if (method === 'email') {
      // Use Supabase Auth to send email
      const emailBody = `Your verification code is: ${code}\n\nThis code will expire in 10 minutes.\n\nIf you did not request this code, please ignore this email.`;
      
      // TODO: In production, use Resend or SendGrid email service
      // For now, log to console for development
      console.log(`📧 MFA Email would be sent to ${email}`);
      console.log(`   Code: ${code}`);
      console.log(`   Expires: ${expiresAt.toISOString()}`);
      console.log(`   Verification ID: ${verification.id}`);
      
      // In production, integrate with email provider:
      // await resend.emails.send({
      //   from: 'AI Apply <security@aiapply.com>',
      //   to: [email],
      //   subject: 'Your Application Verification Code',
      //   html: emailBody
      // });
    } else if (method === 'sms') {
      // Use SMS service like Twilio
      console.log(`📱 MFA SMS would be sent to ${phone}`);
      console.log(`   Code: ${code}`);
      console.log(`   Expires: ${expiresAt.toISOString()}`);
      console.log(`   Verification ID: ${verification.id}`);
      
      // TODO: Integrate with Twilio or similar SMS provider
      // await twilioClient.messages.create({
      //   body: `Your AI Apply verification code is: ${code}. Valid for 10 minutes.`,
      //   to: phone,
      //   from: twilioPhoneNumber
      // });
    }

    return new Response(
      JSON.stringify({
        success: true,
        verificationId: verification.id,
        expiresAt: expiresAt.toISOString(),
        // For demo purposes, include code in response - REMOVE IN PRODUCTION
        devCode: Deno.env.get('ENVIRONMENT') === 'development' ? code : undefined,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in send-mfa-verification:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
