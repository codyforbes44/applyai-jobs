# ElevenLabs Voice Interview Webhook Integration

## Overview

This document describes the webhook-first architecture for ElevenLabs voice interviews. Job context is delivered dynamically via webhook during conversations, not during initialization.

## Architecture

### 1. Interview Initialization (`voice-interview-agent`)
- **Endpoint**: `/functions/v1/voice-interview-agent`
- **Method**: POST
- **Purpose**: Authenticates user, validates request, and returns signed URL for voice conversation

**Request Body**:
```json
{
  "jobId": "uuid-of-job"
}
```

**What it does**:
1. Authenticates user via Supabase Auth
2. Validates job_id format (UUID)
3. Checks rate limiting (5 interviews per day)
4. Requests signed URL from ElevenLabs (no job context sent)
5. Logs interview session start for tracking

**Response**:
```json
{
  "signed_url": "wss://...",
  "agent_id": "agent_3001k1v7zbqdf80txwzf51e209rm"
}
```

**Note**: Job context is NOT sent during initialization. The ElevenLabs agent fetches job details via the webhook during the conversation.

### 2. Job Context Webhook (`elevenlabs-job-webhook`)
- **Endpoint**: `/functions/v1/elevenlabs-job-webhook`
- **Method**: POST
- **Purpose**: Provides job details to ElevenLabs agent during conversation

**Request Body** (from ElevenLabs or external systems):
```json
{
  "job_id": "uuid-of-job",
  "conversation_id": "elevenlabs-conversation-id"
}
```

**What it does**:
1. Validates job_id format
2. Fetches job details from Supabase
3. Structures job context with interview protocols
4. Logs webhook delivery for tracking
5. Returns comprehensive job information

**Response**:
```json
{
  "success": true,
  "job_context": {
    "position": "Software Engineer",
    "company": "Tech Corp",
    "location": "San Francisco, CA",
    "job_type": "full-time",
    "salary_range": "$120k-$180k",
    "description": "...",
    "requirements": [...],
    "benefits": [...],
    "interview_protocol": {
      "steps": [
        {
          "step": 1,
          "name": "Job Application Details",
          "prompt": "..."
        },
        ...
      ]
    },
    "key_requirements": [...],
    "key_benefits": [...]
  },
  "message": "Job context delivered successfully"
}
```

## ElevenLabs Agent Configuration

### Agent ID
- **Interview Agent**: `agent_3001k1v7zbqdf80txwzf51e209rm`
- **Job Search Agent**: `agent_8401k6cbepnmfzp8ydqwszy1svmt`

### Context Delivery Method

The interview agent receives job context via **webhook** during the conversation:

1. **Webhook URL**: `https://shfmhmreawwfjbaeiogp.supabase.co/functions/v1/elevenlabs-job-webhook`
2. **Trigger**: The ElevenLabs agent is configured to call this webhook at the start of conversation
3. **Parameters**: `job_id`, `conversation_id`
4. **Authentication**: None required (public endpoint with rate limiting)

**Required Configuration in ElevenLabs Dashboard**:
- Add webhook URL to agent configuration
- Configure webhook to pass `job_id` parameter
- Set trigger to "conversation start" or "on-demand"

### Interview Protocol Structure

The interview context includes:
1. **Job Information**: Title, company, location, type, salary, description
2. **Requirements & Benefits**: Key qualifications and perks
3. **6-Step Interview Protocol**:
   - Step 1: Collect job application details
   - Step 2: Collect contact information
   - Step 3: MFA verification
   - Step 4: Compensation acknowledgment
   - Step 5: Conduct interview (20-30 min)
   - Step 6: Security protocols (ID, background check, knowledge-based auth)

## Usage Example

### Frontend (Starting Interview)

```typescript
import { supabase } from '@/integrations/supabase/client';

const startVoiceInterview = async (jobId: string) => {
  const { data, error } = await supabase.functions.invoke('voice-interview-agent', {
    body: { jobId }
  });

  if (data?.signed_url) {
    // Open ElevenLabs conversation
    window.open(data.signed_url, 'AI Interview', 'width=700,height=850,popup');
  }
};
```

### External System (Fetching Job Context)

```bash
curl -X POST https://shfmhmreawwfjbaeiogp.supabase.co/functions/v1/elevenlabs-job-webhook \
  -H "Content-Type: application/json" \
  -d '{
    "job_id": "550e8400-e29b-41d4-a716-446655440000",
    "conversation_id": "conv_123abc"
  }'
```

## Logging & Tracking

Both endpoints log to `voice_interactions` table:

```sql
-- Interview start (minimal logging)
{
  "event_type": "interview_started",
  "metadata": {
    "job_id": "uuid"
  }
}

-- Webhook delivery (full context logging)
{
  "event_type": "webhook_job_context_delivered",
  "metadata": {
    "job_id": "uuid",
    "job_title": "Software Engineer",
    "company": "Tech Corp",
    "delivered_at": "2025-01-15T10:30:00Z"
  }
}
```

## Security Features

### Rate Limiting
- 5 interviews per user per 24 hours
- Tracked in `embed_rate_limits` table

### Authentication
- `voice-interview-agent`: Requires JWT authentication
- `elevenlabs-job-webhook`: Public (no JWT) for ElevenLabs access

### Data Validation
- UUID format validation for job_id
- XSS protection via input sanitization
- PII handling per security protocols

## Error Handling

Common errors and responses:

| Error | Status | Description |
|-------|--------|-------------|
| Missing job_id | 400 | job_id required in request |
| Invalid UUID | 400 | job_id must be valid UUID format |
| Job not found | 404 | No job exists with that ID |
| Rate limit exceeded | 429 | User exceeded daily interview limit |
| Auth failure | 401 | Invalid or missing JWT token |

## Future Enhancements

Potential improvements:
1. **Bidirectional webhooks**: ElevenLabs sends interview progress back
2. **Real-time updates**: WebSocket connection for live interview status
3. **Dynamic protocol**: Adjust interview steps based on job category
4. **Multi-language support**: Translate interview protocol based on locale
5. **Analytics**: Track interview completion rates and drop-off points
