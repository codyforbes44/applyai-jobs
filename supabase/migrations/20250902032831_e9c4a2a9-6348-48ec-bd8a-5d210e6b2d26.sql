-- 6) Attach updated_at triggers to key tables
-- company_profiles
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.company_profiles'::regclass AND tgname = 'trg_company_profiles_updated_at'
  ) THEN
    CREATE TRIGGER trg_company_profiles_updated_at
    BEFORE UPDATE ON public.company_profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- jobs
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.jobs'::regclass AND tgname = 'trg_jobs_updated_at'
  ) THEN
    CREATE TRIGGER trg_jobs_updated_at
    BEFORE UPDATE ON public.jobs
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- ai_settings
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.ai_settings'::regclass AND tgname = 'trg_ai_settings_updated_at'
  ) THEN
    CREATE TRIGGER trg_ai_settings_updated_at
    BEFORE UPDATE ON public.ai_settings
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- interviews
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.interviews'::regclass AND tgname = 'trg_interviews_updated_at'
  ) THEN
    CREATE TRIGGER trg_interviews_updated_at
    BEFORE UPDATE ON public.interviews
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- interview_sessions
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.interview_sessions'::regclass AND tgname = 'trg_interview_sessions_updated_at'
  ) THEN
    CREATE TRIGGER trg_interview_sessions_updated_at
    BEFORE UPDATE ON public.interview_sessions
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- integrations
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.integrations'::regclass AND tgname = 'trg_integrations_updated_at'
  ) THEN
    CREATE TRIGGER trg_integrations_updated_at
    BEFORE UPDATE ON public.integrations
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- accessibility_accommodations
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.accessibility_accommodations'::regclass AND tgname = 'trg_accessibility_accommodations_updated_at'
  ) THEN
    CREATE TRIGGER trg_accessibility_accommodations_updated_at
    BEFORE UPDATE ON public.accessibility_accommodations
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- conversation_transcripts
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.conversation_transcripts'::regclass AND tgname = 'trg_conversation_transcripts_updated_at'
  ) THEN
    CREATE TRIGGER trg_conversation_transcripts_updated_at
    BEFORE UPDATE ON public.conversation_transcripts
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;