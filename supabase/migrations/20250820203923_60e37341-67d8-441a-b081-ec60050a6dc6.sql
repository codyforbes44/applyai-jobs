-- Database Infrastructure Cleanup - Remove unused/redundant infrastructure (Fixed)
-- Based on analysis: many tables are empty and some have overlapping functionality

-- 1. Remove completely unused tables (0 rows and no clear immediate use)
-- These tables appear to be unused based on data analysis and functionality overlap

-- Remove SIGINT-related tables (specialized functionality not currently used)
DROP TABLE IF EXISTS public.sigint_rules CASCADE;
DROP TABLE IF EXISTS public.sigint_alerts CASCADE; 
DROP TABLE IF EXISTS public.sigint_analysis CASCADE;
DROP TABLE IF EXISTS public.sigint_events CASCADE;
DROP TABLE IF EXISTS public.sigint_entities CASCADE;
DROP TABLE IF EXISTS public.sigint_sources CASCADE;

-- Remove learning/training infrastructure (not actively used)
DROP TABLE IF EXISTS public.learning_paths CASCADE;
DROP TABLE IF EXISTS public.training_modules CASCADE;
DROP TABLE IF EXISTS public.user_training_progress CASCADE;
DROP TABLE IF EXISTS public.user_career_progress CASCADE;

-- Remove mentorship infrastructure (not actively used)
DROP TABLE IF EXISTS public.mentorship_profiles CASCADE;
DROP TABLE IF EXISTS public.mentorship_matches CASCADE;

-- Remove specialized tables without current usage
DROP TABLE IF EXISTS public.nist_framework_mapping CASCADE;
DROP TABLE IF EXISTS public.taxonomy_versions CASCADE;
DROP TABLE IF EXISTS public.taxonomy_templates CASCADE;
DROP TABLE IF EXISTS public.salary_benchmarks CASCADE;
DROP TABLE IF EXISTS public.skills_market_data CASCADE;

-- Remove accommodation infrastructure (accessibility features not implemented)
DROP TABLE IF EXISTS public.accessibility_accommodations CASCADE;
DROP TABLE IF EXISTS public.accessibility_user_behavior CASCADE;
DROP TABLE IF EXISTS public.accommodation_sessions CASCADE;
DROP TABLE IF EXISTS public.accommodation_templates CASCADE;

-- Remove audit tables with no data (consolidate into security_events)
DROP TABLE IF EXISTS public.role_change_audit CASCADE;
DROP TABLE IF EXISTS public.data_protection_audit CASCADE;
DROP TABLE IF EXISTS public.data_normalization_log CASCADE;

-- Remove redundant rate limiting (keep auth_rate_limits as the primary one)
DROP TABLE IF EXISTS public.application_rate_limits CASCADE;
DROP TABLE IF EXISTS public.company_profile_rate_limits CASCADE;
DROP TABLE IF EXISTS public.application_submission_limits CASCADE;

-- Remove analysis tables without current usage
DROP TABLE IF EXISTS public.matching_analysis CASCADE;
DROP TABLE IF EXISTS public.compliance_reports CASCADE;

-- Remove career development tables (no current implementation)
DROP TABLE IF EXISTS public.career_paths CASCADE;
DROP TABLE IF EXISTS public.certification_roadmaps CASCADE;

-- Remove webhook analytics (use main security_events instead)
DROP TABLE IF EXISTS public.webhook_analytics CASCADE;

-- Remove redundant AI tables
DROP TABLE IF EXISTS public.ai_employer_applications CASCADE;

-- Remove unused interaction logs (keep candidate_interaction_history as primary)
DROP TABLE IF EXISTS public.interview_audit_log CASCADE;
DROP TABLE IF EXISTS public.application_security_log CASCADE;

-- 2. Add foreign key constraints that were missing (check if they exist first)
-- Add proper foreign key relationships for data integrity

DO $$
BEGIN
    -- Fix anonymous_profiles foreign key
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_anonymous_profiles_user' 
        AND table_name = 'anonymous_profiles'
    ) THEN
        ALTER TABLE public.anonymous_profiles 
        ADD CONSTRAINT fk_anonymous_profiles_user 
        FOREIGN KEY (anonymous_user_id) REFERENCES public.anonymous_users(id) ON DELETE CASCADE;
    END IF;

    -- Fix conversation_transcripts foreign keys
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_conversation_transcripts_user' 
        AND table_name = 'conversation_transcripts'
    ) THEN
        ALTER TABLE public.conversation_transcripts 
        ADD CONSTRAINT fk_conversation_transcripts_user 
        FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_conversation_transcripts_anonymous' 
        AND table_name = 'conversation_transcripts'
    ) THEN
        ALTER TABLE public.conversation_transcripts 
        ADD CONSTRAINT fk_conversation_transcripts_anonymous 
        FOREIGN KEY (anonymous_user_id) REFERENCES public.anonymous_users(id) ON DELETE CASCADE;
    END IF;

    -- Fix candidate_interaction_history foreign keys  
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_candidate_interaction_user' 
        AND table_name = 'candidate_interaction_history'
    ) THEN
        ALTER TABLE public.candidate_interaction_history 
        ADD CONSTRAINT fk_candidate_interaction_user 
        FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_candidate_interaction_anonymous' 
        AND table_name = 'candidate_interaction_history'
    ) THEN
        ALTER TABLE public.candidate_interaction_history 
        ADD CONSTRAINT fk_candidate_interaction_anonymous 
        FOREIGN KEY (anonymous_user_id) REFERENCES public.anonymous_users(id) ON DELETE CASCADE;
    END IF;

    -- Fix user_interactions foreign keys
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_user_interactions_user' 
        AND table_name = 'user_interactions'
    ) THEN
        ALTER TABLE public.user_interactions 
        ADD CONSTRAINT fk_user_interactions_user 
        FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_user_interactions_anonymous' 
        AND table_name = 'user_interactions'
    ) THEN
        ALTER TABLE public.user_interactions 
        ADD CONSTRAINT fk_user_interactions_anonymous 
        FOREIGN KEY (anonymous_user_id) REFERENCES public.anonymous_users(id) ON DELETE CASCADE;
    END IF;

    -- Fix profiles foreign key
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_profiles_user' 
        AND table_name = 'profiles'
    ) THEN
        ALTER TABLE public.profiles 
        ADD CONSTRAINT fk_profiles_user 
        FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;

    -- Fix user_roles foreign key  
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_user_roles_user' 
        AND table_name = 'user_roles'
    ) THEN
        ALTER TABLE public.user_roles 
        ADD CONSTRAINT fk_user_roles_user 
        FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;

    -- Fix company_profiles foreign key
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_company_profiles_user' 
        AND table_name = 'company_profiles'
    ) THEN
        ALTER TABLE public.company_profiles 
        ADD CONSTRAINT fk_company_profiles_user 
        FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;
END $$;

-- 3. Remove unused functions that reference dropped tables
DROP FUNCTION IF EXISTS public.check_application_rate_limit CASCADE;
DROP FUNCTION IF EXISTS public.check_enhanced_application_rate_limit CASCADE; 
DROP FUNCTION IF EXISTS public.check_application_submission_rate_limit CASCADE;
DROP FUNCTION IF EXISTS public.check_company_profile_rate_limit CASCADE;
DROP FUNCTION IF EXISTS public.check_company_profile_api_rate_limit CASCADE;

-- Log the cleanup
INSERT INTO public.security_events (
  event_type,
  event_details
) VALUES (
  'database_cleanup',
  jsonb_build_object(
    'action', 'infrastructure_cleanup',
    'timestamp', now(),
    'removed_tables', array[
      'sigint_*', 'learning_paths', 'training_modules', 'mentorship_*',
      'accessibility_*', 'accommodation_*', 'audit_tables', 'rate_limits_redundant'
    ],
    'added_foreign_keys', 'multiple',
    'description', 'Cleaned up unused database infrastructure and fixed relational integrity'
  )
);