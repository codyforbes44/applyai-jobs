import { handleCORS, corsHeaders } from '../_shared/cors.ts';
import { createSupabaseClient } from '../_shared/supabase-client.ts';
import { isValidUUID, hashPII } from '../_shared/utils.ts';
import { successResponse, errorResponse, validationErrorResponse } from '../_shared/responses.ts';

Deno.serve(async (req) => {
  // Handle CORS preflight
  const corsResponse = handleCORS(req);
  if (corsResponse) return corsResponse;

  try {
    const body = await req.json();
    const { applicationId, code, resend } = body;

    // Validation
    const errors: Record<string, string> = {};
    
    if (!applicationId || !isValidUUID(applicationId)) {
      errors.applicationId = 'Valid application ID is required';
    }
    
    if (!resend && !code) {
      errors.code = 'Verification code is required';
    }
    
    if (Object.keys(errors).length > 0) {
      return validationErrorResponse(errors);
    }

    const supabase = createSupabaseClient();

    // Handle resend request
    if (resend) {
      console.log(`🔄 Resending MFA code for application ${applicationId}`);
      
      return successResponse({
        message: 'To resend verification code, please use the send-mfa-verification endpoint',
        resent: false,
      });
    }

    // Get latest verification for this application
    const { data: verifications, error: fetchError } = await supabase
      .from('application_mfa_verifications')
      .select('*')
      .eq('application_id', applicationId)
      .is('verified_at', null)
      .order('created_at', { ascending: false })
      .limit(1);

    if (fetchError || !verifications || verifications.length === 0) {
      console.log(`❌ No pending verification found for application ${applicationId}`);
      return errorResponse('No pending verification found', 404);
    }

    const verification = verifications[0];

    // Check if expired
    if (new Date(verification.expires_at) < new Date()) {
      console.log(`⏰ Verification code expired for application ${applicationId}`);
      return errorResponse('Verification code has expired. Please request a new one.', 400);
    }

    // Check max attempts
    if (verification.attempts >= 5) {
      console.log(`🚫 Maximum attempts exceeded for application ${applicationId}`);
      return errorResponse('Maximum verification attempts exceeded. Please request a new code.', 400);
    }

    // Hash the provided code using shared utility
    const codeHash = await hashPII(code);

    // Increment attempts
    await supabase
      .from('application_mfa_verifications')
      .update({ attempts: verification.attempts + 1 })
      .eq('id', verification.id);

    // Verify code
    if (codeHash !== verification.verification_code_hash) {
      const attemptsLeft = 5 - (verification.attempts + 1);
      console.log(`❌ Invalid code for application ${applicationId} (${attemptsLeft} attempts left)`);
      return errorResponse(`Invalid verification code. ${attemptsLeft} attempts remaining.`, 400);
    }

    // Mark as verified
    const { error: updateVerificationError } = await supabase
      .from('application_mfa_verifications')
      .update({ verified_at: new Date().toISOString() })
      .eq('id', verification.id);

    if (updateVerificationError) {
      console.error('❌ Failed to update verification:', updateVerificationError);
      return errorResponse('Failed to update verification status');
    }

    // Update application
    const { error: updateApplicationError } = await supabase
      .from('applications')
      .update({
        mfa_verified: true,
        mfa_verified_at: new Date().toISOString(),
      })
      .eq('id', applicationId);

    if (updateApplicationError) {
      console.error('❌ Failed to update application:', updateApplicationError);
      return errorResponse('Failed to update application status');
    }

    console.log('✅ MFA verification successful for application:', applicationId);

    return successResponse({
      verified: true,
      message: 'Verification successful',
    });

  } catch (error) {
    console.error('❌ Error in verify-mfa-code:', error);
    return errorResponse(error, 400);
  }
});
