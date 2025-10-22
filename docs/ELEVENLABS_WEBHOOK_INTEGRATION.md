# ElevenLabs Voice Interview Webhook Integration

## Overview

This document describes the outbound webhook system that delivers job context to ElevenLabs voice agents during interviews.

## Architecture

### 1. Interview Initialization (`voice-interview-agent`)
- **Endpoint**: `/functions/v1/voice-interview-agent`
- **Method**: POST
- **Purpose**: Starts a voice interview by fetching job details and sending them to ElevenLabs

**Request Body**:
```json
{
  "jobId": "uuid-of-job"
}
```

**What it does**:
1. Fetches job details (title, description, requirements, benefits)
2. Builds comprehensive interview context with security protocols
3. Sends job context to ElevenLabs via agent overrides:
   - Custom prompt with full interview protocol
   - First message tailored to the specific job
4. Returns signed URL for voice conversation

**Response**:
```json
{
  "signed_url": "wss://...",
  "agent_id": "agent_3001k1v7zbqdf80txwzf51e209rm",
  "job_details": {
    "id": "uuid",
    "title": "Software Engineer",
    "company": "Tech Corp",
    "location": "San Francisco, CA"
  },
  "interview_context": "Full interview protocol..."
}
```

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

The interview agent receives job context via **agent overrides** when starting the conversation:

```javascript
{
  agent: {
    prompt: {
      prompt: interviewContext  // Full interview protocol with job details
    },
    first_message: "Hello! I'm the AI interviewer for [Job Title] at [Company]..."
  }
}
```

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
-- Interview start
{
  "event_type": "interview_started",
  "metadata": {
    "job_id": "uuid",
    "job_title": "Software Engineer",
    "company": "Tech Corp",
    "interview_context": "..."
  }
}

-- Webhook delivery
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
