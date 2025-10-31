# Security Automation Cron Jobs

This document outlines the automated security tasks that should be scheduled in Supabase.

## Required Extension

First, enable the `pg_cron` extension in your Supabase project:

1. Go to https://supabase.com/dashboard/project/{project_id}/database/extensions
2. Search for "pg_cron"
3. Enable the extension

## Scheduled Jobs

### 1. Auto-Block Malicious Actors
**Frequency:** Every 5 minutes
**Function:** `auto_block_malicious_actors()`
**Purpose:** Automatically block IPs and fingerprints showing malicious behavior

```sql
SELECT cron.schedule(
  'auto-block-threats',
  '*/5 * * * *',
  $$SELECT public.auto_block_malicious_actors()$$
);
```

### 2. Cleanup Old Sensitive Data
**Frequency:** Daily at 2 AM
**Function:** `cleanup_old_sensitive_data()`
**Purpose:** Remove old security logs, anonymize old applications, clean API logs

```sql
SELECT cron.schedule(
  'cleanup-sensitive-data',
  '0 2 * * *',
  $$SELECT public.cleanup_old_sensitive_data()$$
);
```

### 3. Security Dashboard Metrics Update
**Frequency:** Every hour
**Function:** Update materialized views if created
**Purpose:** Keep security metrics fresh

```sql
-- If you create materialized views for security metrics
SELECT cron.schedule(
  'refresh-security-metrics',
  '0 * * * *',
  $$REFRESH MATERIALIZED VIEW CONCURRENTLY security_metrics_summary$$
);
```

## Manual Setup Instructions

1. Connect to your Supabase SQL Editor: https://supabase.com/dashboard/project/{project_id}/sql/new

2. Enable pg_cron if not already enabled:
```sql
CREATE EXTENSION IF NOT EXISTS pg_cron;
```

3. Run each cron.schedule command above

4. Verify scheduled jobs:
```sql
SELECT * FROM cron.job;
```

5. View job run history:
```sql
SELECT * FROM cron.job_run_details ORDER BY start_time DESC LIMIT 10;
```

## Monitoring Cron Jobs

Check if jobs are running successfully:

```sql
SELECT 
  job_id,
  job_name,
  status,
  return_message,
  start_time,
  end_time
FROM cron.job_run_details
WHERE status = 'failed'
ORDER BY start_time DESC
LIMIT 20;
```

## Removing Jobs (if needed)

```sql
-- List all jobs
SELECT jobid, jobname, schedule FROM cron.job;

-- Remove a specific job
SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = 'job-name-here';
```

## Alert Notifications

Consider setting up alerts for failed cron jobs:

```sql
CREATE OR REPLACE FUNCTION notify_on_cron_failure()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'failed' THEN
    INSERT INTO public.security_alerts (
      alert_type,
      severity,
      title,
      description,
      alert_data
    ) VALUES (
      'cron_job_failure',
      'high',
      'Automated Security Job Failed',
      'A scheduled security task failed to complete',
      jsonb_build_object(
        'job_name', NEW.job_name,
        'error', NEW.return_message,
        'timestamp', NEW.start_time
      )
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_cron_failure_alert
AFTER INSERT ON cron.job_run_details
FOR EACH ROW
WHEN (NEW.status = 'failed')
EXECUTE FUNCTION notify_on_cron_failure();
```
