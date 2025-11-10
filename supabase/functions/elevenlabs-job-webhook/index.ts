import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { handleCORS } from "../_shared/cors.ts";
import { successResponse, errorResponse, validationErrorResponse } from "../_shared/responses.ts";
import { isValidUUID } from "../_shared/utils.ts";
import { verifyWebhookSignature } from "../_shared/elevenlabs.ts";
import { createLogger } from "../_shared/logger.ts";
import { cache } from "../_shared/cache.ts";

Deno.serve(async (req) => {
  const logger = createLogger({ function: 'elevenlabs-job-webhook' });
  const requestId = crypto.randomUUID();
  logger.setContext({ request_id: requestId });

  // Handle CORS
  const corsResponse = handleCORS(req);
  if (corsResponse) return corsResponse;

  try {
    logger.info('Webhook request received');

    // Get request body as text for signature verification
    const bodyText = await req.text();
    const body = JSON.parse(bodyText);

    // Verify webhook signature (if secret is configured)
    const signature = req.headers.get('x-elevenlabs-signature');
    const webhookSecret = Deno.env.get('ELEVENLABS_WEBHOOK_SECRET');
    
    if (webhookSecret && !verifyWebhookSignature(bodyText, signature, webhookSecret)) {
      logger.warn('Invalid webhook signature');
      return errorResponse('Invalid webhook signature', 401);
    }

    const { job_id, conversation_id } = body;

    // Validate job_id
    if (!job_id) {
      logger.warn('Missing job_id in request');
      return validationErrorResponse({ job_id: 'Job ID is required' });
    }

    if (!isValidUUID(job_id)) {
      logger.warn('Invalid job_id format', { job_id });
      return validationErrorResponse({ job_id: 'Invalid UUID format' });
    }

    logger.info('Processing webhook for job', { job_id, conversation_id });

    // Use admin client for data access
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Fetch job details with caching (10 minute cache for frequently accessed jobs)
    const job = await cache.getOrSet(
      `job_${job_id}`,
      async () => {
        const { data, error: jobError } = await supabase
          .from('jobs')
          .select('id, title, company, location, description, requirements, salary_min, salary_max, benefits, job_type, category')
          .eq('id', job_id)
          .single();

        if (jobError || !data) {
          logger.error('Job not found', { job_id, error: jobError });
          throw new Error('Job not found');
        }

        return data;
      },
      600 // 10 minute cache
    );

    // Fetch active interview questions with caching
    const questions = await cache.getOrSet(
      `interview_questions_${job_id}`,
      async () => {
        const { data, error: questionsError } = await supabase
          .from('interview_questions')
          .select('id, question_text, question_type, difficulty_level, estimated_time')
          .eq('is_active', true)
          .or(`job_category.eq.${job.category || 'All'},job_category.eq.All`)
          .order('question_type')
          .limit(6);

        if (questionsError) {
          logger.error('Error fetching questions', { error: questionsError });
          return [];
        }

        return data || [];
      },
      600 // 10 minute cache
    );

    // Build comprehensive job context
    const jobContext = {
      position: job.title,
      company: job.company,
      location: job.location,
      job_type: job.job_type,
      description: job.description,
      requirements: job.requirements || [],
      benefits: job.benefits || [],
      
      compensation_details: {
        salary_range: job.salary_min && job.salary_max 
          ? `$${job.salary_min} - $${job.salary_max}` 
          : 'Competitive compensation as advertised',
        benefits_summary: job.benefits?.join(', ') || 'Full benefits package',
        start_requirement: '30 days from offer acceptance',
        work_arrangement: job.job_type || 'On-site/Hybrid'
      },

      interview_protocol: {
        steps: [
          {
            step: 1,
            name: "Job Application Details",
            prompt: "Ask: company name, exact job title, where they saw the ad, and reference number."
          },
          {
            step: 2,
            name: "Contact Information",
            prompt: "Collect: full name, email address, and phone number."
          },
          {
            step: 3,
            name: "MFA Verification",
            prompt: "Send 6-digit code to email. Wait for verification. Allow 'resend' if needed. Required before proceeding."
          },
          {
            step: 4,
            name: "Compensation Acknowledgment",
            prompt: "Confirm acceptance of: wages as advertised, benefits package, and 30-day start timing. Required: YES response."
          },
          {
            step: 5,
            name: "Conduct Interview",
            duration_minutes: "15-20",
            focus_areas: job.requirements?.slice(0, 5) || []
          },
          {
            step: 6,
            name: "Post-Interview Security Protocols",
            checks: [
              {
                name: "Location & ID Verification",
                prompt: "Confirm ability to travel to job location and provide valid ID."
              },
              {
                name: "Background Check Consent",
                prompt: "Obtain consent for background check including ID verification, education verification, and record checks."
              },
              {
                name: "Knowledge-Based Authentication",
                prompt: "Ask about teenage artistic experience. Record full answer for identity verification."
              }
            ]
          }
        ]
      },

      key_requirements: job.requirements?.slice(0, 5) || [],
      key_benefits: job.benefits?.slice(0, 3) || [],

      interview_questions: questions?.map((q, index) => ({
        sequence: index + 1,
        id: q.id,
        text: q.question_text,
        type: q.question_type,
        difficulty: q.difficulty_level,
        estimated_time_seconds: q.estimated_time || 300,
        follow_up_prompt: `After the candidate answers, acknowledge their response and naturally transition to the next question.`
      })) || [],

      total_questions: questions?.length || 0,
      estimated_interview_time_minutes: Math.ceil((questions?.reduce((sum, q) => sum + (q.estimated_time || 300), 0) || 1800) / 60)
    };

    // Log webhook delivery with new schema
    if (conversation_id) {
      await supabase.from('voice_interactions').insert({
        session_id: conversation_id,
        conversation_id: conversation_id,
        agent_id: Deno.env.get('ELEVENLABS_AGENT_ID') || 'unknown',
        event_type: 'context_delivered',
        interaction_type: 'webhook_context',
        language_code: 'en',
        voice_model: 'elevenlabs',
        processing_provider: 'elevenlabs',
        metadata: {
          job_id: job_id,
          job_title: job.title,
          company: job.company,
          question_count: questions?.length || 0,
          delivered_at: new Date().toISOString()
        }
      }).catch(err => {
        logger.warn('Failed to log interaction', { error: err });
      });
    }

    logger.info('Job context delivered successfully', { 
      job_id,
      questions_count: questions.length,
      conversation_id 
    });

    return successResponse({
      job_context: jobContext,
      message: `Job context for ${job.title} at ${job.company} delivered successfully`,
      request_id: requestId,
    });

  } catch (error) {
    logger.error('Error in elevenlabs-job-webhook', { 
      error: error instanceof Error ? error.message : 'Unknown' 
    });

    return errorResponse(
      error instanceof Error ? error.message : 'Failed to deliver job context',
      500
    );
  }
});
