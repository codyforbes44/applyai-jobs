# ElevenLabs Voice Agent Integration

## Overview

Apply AI integrates ElevenLabs Conversational AI to provide voice-powered job search and application experiences. This integration uses the official `@11labs/react` SDK with best practices for security, performance, and user experience.

## Architecture

```
┌─────────────────┐
│  User Browser   │
│   (React App)   │
└────────┬────────┘
         │
         │ 1. Request signed URL
         ▼
┌─────────────────────────────────┐
│  Edge Function                  │
│  elevenlabs-signed-url          │
│  - Validate user/rate limit     │
│  - Call ElevenLabs API          │
│  - Return signed URL + metadata │
└────────┬────────────────────────┘
         │
         │ 2. Signed URL returned
         ▼
┌─────────────────┐
│  VoiceAgent.tsx │
│  useConversation│
└────────┬────────┘
         │
         │ 3. Connect via WebSocket
         ▼
┌─────────────────────────────────┐
│  ElevenLabs Conversational AI   │
│  - Voice recognition            │
│  - LLM processing               │
│  - Voice synthesis              │
│  - Client tool execution        │
└─────────────────────────────────┘
```

## Setup Instructions

### 1. ElevenLabs Account Setup

1. Create an account at [elevenlabs.io](https://elevenlabs.io)
2. Navigate to the Conversational AI section
3. Create a new agent with:
   - **Name**: Apply AI Voice Agent
   - **Voice**: Sarah (EXAVITQu4vr4xnSDxMaL) or your preferred voice
   - **Language**: English
   - **System Prompt**: Customize for job search context

### 2. Configure API Keys

Add the following secrets in Supabase:

```bash
# In Supabase Dashboard > Settings > Functions > Secrets
ELEVENLABS_API_KEY=your_api_key_here
ELEVENLABS_AGENT_ID=your_agent_id_here
```

Or use the Supabase CLI:

```bash
supabase secrets set ELEVENLABS_API_KEY=your_api_key_here
supabase secrets set ELEVENLABS_AGENT_ID=your_agent_id_here
```

### 3. Agent Configuration in ElevenLabs UI

Configure the following in your ElevenLabs agent:

**System Prompt:**
```
You are a helpful AI recruiting assistant for Apply AI. Help users find jobs and answer questions about the platform.

Be conversational, friendly, and professional. Keep responses concise and natural. When users ask about jobs, provide helpful information and guide them to the jobs page or application process.
```

**Client Tools (Optional):**
- `searchJobs`: Trigger job search based on user query
- `getJobDetails`: Fetch specific job information
- `submitApplication`: Start application process

### 4. Test the Integration

Use the admin dashboard to test the connection:

1. Navigate to Admin > Integrations > Voice Agent
2. Click "Test Connection"
3. Verify the signed URL is generated successfully

## Components

### VoiceAgent.tsx

Core conversational AI component using the `@11labs/react` hook.

**Features:**
- Automatic microphone permission handling
- Real-time connection status
- Speaking state indicator
- Client tool integration
- Custom prompt overrides
- Conversation logging

**Usage:**
```tsx
import { VoiceAgent } from '@/components/voice/VoiceAgent';

<VoiceAgent 
  onEnd={() => console.log('Session ended')}
  jobContext="Available positions in Dallas, TX..."
/>
```

### FloatingVoiceCTA.tsx

Floating call-to-action button that expands into the voice interface.

**Features:**
- Configurable positioning (bottom-left, bottom-right, bottom-center)
- Always visible or scroll-triggered
- Dismissible with localStorage persistence
- Responsive design
- Loading states

**Usage:**
```tsx
import { FloatingVoiceCTA } from '@/components/voice/FloatingVoiceCTA';

// Always visible at bottom center
<FloatingVoiceCTA alwaysVisible position="bottom-center" />

// Show after scrolling, bottom right
<FloatingVoiceCTA scrollTrigger position="bottom-right" />
```

## Edge Function

### elevenlabs-signed-url

Securely generates signed URLs for ElevenLabs agent connections.

**Endpoint:** `/functions/v1/elevenlabs-signed-url`

**Method:** POST

**Rate Limits:**
- Authenticated users: 50 sessions / day
- Anonymous users: 10 sessions / hour

**Request:**
```json
{}
```

**Response:**
```json
{
  "signed_url": "wss://...",
  "agent_id": "agent_id",
  "expires_at": "2025-01-10T12:00:00Z",
  "conversation_id": "conv_123",
  "metadata": {
    "user_id": "user_123",
    "anonymous_user_id": null
  }
}
```

**Error Responses:**
```json
{
  "error": "Rate limit exceeded. Please try again later.",
  "code": "RATE_LIMIT_EXCEEDED"
}
```

```json
{
  "error": "Failed to generate voice agent connection",
  "code": "ELEVENLABS_API_ERROR",
  "status": 500
}
```

## Database Schema

### voice_conversations

Logs all voice agent sessions for analytics and debugging.

```sql
CREATE TABLE voice_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  anonymous_user_id text,
  conversation_id text NOT NULL,
  agent_id text NOT NULL,
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);
```

**Indexes:**
- `idx_voice_conversations_user_id`
- `idx_voice_conversations_conversation_id`
- `idx_voice_conversations_started_at`

**RLS Policies:**
- Users can view own conversations
- Users can insert own conversations
- Users can update own conversations

## Client Tools

Client tools enable the agent to trigger actions in the frontend application.

### searchJobs

Searches for jobs based on user criteria.

**Parameters:**
```typescript
{
  query: string;      // Search query
  location?: string;  // Optional location filter
}
```

**Returns:**
```json
{
  "message": "I'm searching for jobs matching your criteria...",
  "action": "redirect_to_jobs"
}
```

### getJobDetails

Fetches detailed information about a specific job.

**Parameters:**
```typescript
{
  jobId: string;  // UUID of the job
}
```

**Returns:**
```json
{
  "message": "Let me get those details for you."
}
```

## Configuration

### src/config/constants.ts

```typescript
export const ELEVENLABS = {
  DEFAULT_VOICE: 'EXAVITQu4vr4xnSDxMaL', // Sarah
  VOICES: {
    SARAH: 'EXAVITQu4vr4xnSDxMaL',
    ROGER: 'CwhRBWXzGAHq8TQ4Fs17',
    ARIA: '9BWtsMINqrJLrRacOk9x',
    LAURA: 'FGY2WhTYpPnrIDTdsKH5',
    CHARLIE: 'IKne3meq5aSn9XLyUdCD',
  }
} as const;
```

## Troubleshooting

### Connection Issues

**Problem:** Voice agent won't connect
**Solution:**
1. Check that ELEVENLABS_API_KEY and ELEVENLABS_AGENT_ID are set
2. Verify agent is active in ElevenLabs dashboard
3. Check browser console for detailed errors
4. Test connection in admin dashboard

### Microphone Access

**Problem:** Microphone permission denied
**Solution:**
1. Ensure HTTPS is used (required for microphone access)
2. Check browser permissions for microphone
3. Verify site is not blocked in browser settings
4. Try a different browser

### Rate Limiting

**Problem:** "Rate limit exceeded" error
**Solution:**
1. Authenticated users get higher limits (50/day vs 10/hour)
2. Wait for the rate limit window to reset
3. Contact support to increase limits if needed

### Poor Audio Quality

**Problem:** Voice is choppy or unclear
**Solution:**
1. Check internet connection speed
2. Reduce background noise
3. Use headphones for better audio isolation
4. Try a different microphone

### Agent Not Responding

**Problem:** Agent connects but doesn't respond
**Solution:**
1. Check ElevenLabs agent configuration
2. Verify system prompt is set correctly
3. Check for errors in edge function logs
4. Ensure WebSocket connection is stable

## Best Practices

### Security

1. **Never expose API keys** - Always use edge functions
2. **Implement rate limiting** - Prevent abuse
3. **Validate user input** - Sanitize all data
4. **Log conversations** - Track for analytics and debugging
5. **Monitor usage** - Watch for unusual patterns

### Performance

1. **Cache signed URLs** - Reuse for same session (15 min expiry)
2. **Lazy load components** - Don't load until needed
3. **Optimize audio** - Use appropriate bitrate
4. **Monitor latency** - Track connection times
5. **Handle errors gracefully** - Provide fallback options

### User Experience

1. **Request permissions early** - Explain why microphone is needed
2. **Show connection status** - Keep users informed
3. **Provide visual feedback** - Show speaking/listening states
4. **Enable easy exit** - Allow users to end session anytime
5. **Give helpful tips** - Guide users on how to use voice

## Monitoring & Analytics

### Metrics to Track

1. **Connection success rate**
2. **Average session duration**
3. **User satisfaction (post-conversation)**
4. **Error rates by type**
5. **Rate limit hits**
6. **Peak usage times**

### Database Queries

**Active sessions:**
```sql
SELECT COUNT(*) FROM voice_conversations
WHERE ended_at IS NULL;
```

**Average session duration:**
```sql
SELECT AVG(EXTRACT(EPOCH FROM (ended_at - started_at))) as avg_duration_seconds
FROM voice_conversations
WHERE ended_at IS NOT NULL;
```

**Sessions by user type:**
```sql
SELECT 
  CASE 
    WHEN user_id IS NOT NULL THEN 'authenticated'
    ELSE 'anonymous'
  END as user_type,
  COUNT(*) as session_count
FROM voice_conversations
GROUP BY user_type;
```

## Future Enhancements

1. **Multi-language support** - Add support for more languages
2. **Custom voices** - Allow voice selection by user
3. **Conversation history** - Show past conversations
4. **Voice commands** - Add shortcuts for common actions
5. **Analytics dashboard** - Visualize usage data
6. **A/B testing** - Test different prompts/voices
7. **Integration with calendar** - Schedule interviews
8. **Real-time transcription** - Show text as user speaks

## Support

For issues or questions:
- Check [ElevenLabs Documentation](https://elevenlabs.io/docs)
- Review edge function logs in Supabase
- Contact support at support@apply-ai.com
- File issues on GitHub

## License

This integration is part of Apply AI and follows the same license terms.
