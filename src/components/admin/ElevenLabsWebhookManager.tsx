import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { MessageCircle, Copy, ExternalLink, TestTube, FileText } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

export default function ElevenLabsWebhookManager() {
  const [testJobId, setTestJobId] = useState('');
  const [testConversationId, setTestConversationId] = useState('');
  const [testing, setTesting] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('');

  // Get the webhook URL
  const getWebhookUrl = () => {
    const url = `${window.location.origin}/functions/v1/elevenlabs-job-webhook`;
    setWebhookUrl(url);
    return url;
  };

  // Copy webhook URL to clipboard
  const copyWebhookUrl = () => {
    const url = getWebhookUrl();
    navigator.clipboard.writeText(url);
    toast.success('Webhook URL copied to clipboard');
  };

  // Test the webhook
  const testWebhook = async () => {
    if (!testJobId) {
      toast.error('Please enter a Job ID to test');
      return;
    }

    setTesting(true);
    try {
      const { data, error } = await supabase.functions.invoke('elevenlabs-job-webhook', {
        body: {
          job_id: testJobId,
          conversation_id: testConversationId || undefined,
        },
      });

      if (error) throw error;

      toast.success('Webhook test successful');
      console.log('Webhook response:', data);
    } catch (error: any) {
      console.error('Webhook test error:', error);
      toast.error(error.message || 'Webhook test failed');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">ElevenLabs Webhook Integration</h2>
          <p className="text-muted-foreground">
            Outbound webhook automatically sends job details (title, description, requirements) to ElevenLabs when users start interviews
          </p>
        </div>
        <MessageCircle className="h-8 w-8 text-muted-foreground" />
      </div>

      <Tabs defaultValue="setup" className="space-y-4">
        <TabsList>
          <TabsTrigger value="setup">Setup</TabsTrigger>
          <TabsTrigger value="testing">Testing</TabsTrigger>
          <TabsTrigger value="docs">Documentation</TabsTrigger>
        </TabsList>

        <TabsContent value="setup" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Webhook Endpoint</CardTitle>
              <CardDescription>
                Use this endpoint URL in your ElevenLabs voice agent configuration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Public Webhook URL</Label>
                <div className="flex gap-2">
                  <Input
                    value={webhookUrl || getWebhookUrl()}
                    readOnly
                    className="font-mono text-sm"
                  />
                  <Button variant="outline" size="icon" onClick={copyWebhookUrl}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  This endpoint delivers job context to your ElevenLabs voice agent
                </p>
              </div>

              <div className="rounded-lg bg-muted p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">POST</Badge>
                  <span className="font-mono text-sm">elevenlabs-job-webhook</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Accepts: <code className="text-xs">job_id</code> (required) and{' '}
                  <code className="text-xs">conversation_id</code> (optional)
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Configuration Steps</CardTitle>
              <CardDescription>How to integrate with ElevenLabs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-primary/10 p-4 rounded-lg mb-4">
                <p className="text-sm font-medium text-primary">✅ Automated Integration - No Manual Setup Required!</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Job context is automatically delivered to ElevenLabs when users start voice interviews
                </p>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-medium text-sm">How It Works:</h4>
                <ol className="space-y-2 list-decimal list-inside text-sm text-muted-foreground">
                  <li>User clicks "Apply Now" on a job listing</li>
                  <li>User completes security verification steps</li>
                  <li>Voice interview agent starts with job ID</li>
                  <li>System fetches complete job details:
                    <ul className="list-disc list-inside ml-6 mt-1 space-y-1 text-xs">
                      <li>Job Title & Company</li>
                      <li>Full Job Description</li>
                      <li>Requirements List</li>
                      <li>Benefits & Compensation</li>
                      <li>Location & Job Type</li>
                    </ul>
                  </li>
                  <li>Job context injected into ElevenLabs agent via overrides</li>
                  <li>AI conducts personalized, job-specific interview</li>
                </ol>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Security Information</CardTitle>
              <CardDescription>Webhook security and authentication</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <Badge variant="outline" className="mt-0.5">Public</Badge>
                <div className="space-y-1">
                  <p className="text-sm font-medium">No Authentication Required</p>
                  <p className="text-sm text-muted-foreground">
                    This webhook is public and does not require authentication. It returns
                    only public job information.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Badge variant="outline" className="mt-0.5">Rate Limited</Badge>
                <div className="space-y-1">
                  <p className="text-sm font-medium">Protected by Rate Limiting</p>
                  <p className="text-sm text-muted-foreground">
                    Automatic rate limiting protects against abuse and excessive requests.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="testing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Test Webhook</CardTitle>
              <CardDescription>
                Test the webhook by providing a job ID from your database
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="jobId">Job ID *</Label>
                <Input
                  id="jobId"
                  placeholder="Enter a valid job ID"
                  value={testJobId}
                  onChange={(e) => setTestJobId(e.target.value)}
                />
                <p className="text-sm text-muted-foreground">
                  Use a job ID from your jobs table
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="conversationId">Conversation ID (Optional)</Label>
                <Input
                  id="conversationId"
                  placeholder="Enter a conversation ID"
                  value={testConversationId}
                  onChange={(e) => setTestConversationId(e.target.value)}
                />
                <p className="text-sm text-muted-foreground">
                  Optional: Link this request to a specific conversation
                </p>
              </div>

              <Button onClick={testWebhook} disabled={testing} className="w-full">
                <TestTube className="mr-2 h-4 w-4" />
                {testing ? 'Testing...' : 'Test Webhook'}
              </Button>

              <div className="rounded-lg bg-muted p-4 space-y-2">
                <p className="text-sm font-medium">Expected Response</p>
                <pre className="text-xs overflow-x-auto">
{`{
  "success": true,
  "job": {
    "id": "...",
    "title": "...",
    "company": "...",
    "description": "...",
    "requirements": [...],
    "salary_range": "...",
    ...
  }
}`}
                </pre>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Request Format</CardTitle>
              <CardDescription>How to call the webhook</CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="text-xs overflow-x-auto bg-muted p-4 rounded-lg">
{`POST ${webhookUrl || getWebhookUrl()}
Content-Type: application/json

{
  "job_id": "uuid-here",
  "conversation_id": "optional-conversation-id"
}`}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="docs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Integration Documentation</CardTitle>
              <CardDescription>
                Complete guide to integrating ElevenLabs voice agents
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <h3 className="font-semibold">What Gets Sent to ElevenLabs</h3>
                <ul className="space-y-2 list-disc list-inside text-sm text-muted-foreground">
                  <li><strong>Job Identification:</strong> Job ID, Title, Company Name</li>
                  <li><strong>Job Details:</strong> Full description, location, type, salary range</li>
                  <li><strong>Requirements:</strong> Complete list of technical and experience requirements</li>
                  <li><strong>Benefits:</strong> Compensation packages and perks</li>
                  <li><strong>Interview Protocol:</strong> 6-step structured interview flow with built-in security checks</li>
                  <li><strong>Context Instructions:</strong> AI agent receives tailored prompts and questions for the specific role</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Integration Flow</h3>
                <div className="bg-muted/50 p-3 rounded-lg space-y-2 text-sm text-muted-foreground">
                  <div><strong>1. Trigger:</strong> User initiates voice interview from job listing</div>
                  <div><strong>2. Function:</strong> <code className="bg-background px-1 py-0.5 rounded text-xs">voice-interview-agent</code> edge function processes request</div>
                  <div><strong>3. Database:</strong> Fetches complete job record from <code className="bg-background px-1 py-0.5 rounded text-xs">jobs</code> table</div>
                  <div><strong>4. Validation:</strong> UUID format check + rate limiting (5 interviews/day per user)</div>
                  <div><strong>5. ElevenLabs API:</strong> Sends job context via agent overrides to signed URL endpoint</div>
                  <div><strong>6. Logging:</strong> Records session start in <code className="bg-background px-1 py-0.5 rounded text-xs">voice_interactions</code> table</div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Technical Implementation</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div><strong>Edge Function:</strong> <code className="bg-muted px-1 py-0.5 rounded text-xs">supabase/functions/voice-interview-agent/index.ts</code></div>
                  <div><strong>Agent ID:</strong> <code className="bg-muted px-1 py-0.5 rounded text-xs">agent_3001k1v7zbqdf80txwzf51e209rm</code></div>
                  <div>
                    <strong>Database Tables:</strong>
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                      <li><code className="bg-muted px-1 py-0.5 rounded text-xs">jobs</code> - Source for all job details</li>
                      <li><code className="bg-muted px-1 py-0.5 rounded text-xs">voice_interactions</code> - Interview session logs</li>
                      <li><code className="bg-muted px-1 py-0.5 rounded text-xs">embed_rate_limits</code> - Rate limiting tracking</li>
                    </ul>
                  </div>
                  <div>
                    <strong>Security Features:</strong>
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                      <li>JWT authentication required</li>
                      <li>UUID validation for job IDs</li>
                      <li>Rate limiting: 5 interviews/user/day</li>
                      <li>Admin client for secure database queries</li>
                    </ul>
                  </div>
                </div>
              </div>

              <Button variant="outline" className="w-full" asChild>
                <a
                  href="https://docs.lovable.dev/features/elevenlabs"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FileText className="mr-2 h-4 w-4" />
                  View Full Documentation
                  <ExternalLink className="ml-2 h-4 w-4" />
                </a>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>ElevenLabs Configuration</CardTitle>
              <CardDescription>
                Example client tool configuration for your voice agent
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Automatic Agent Context Injection</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  The system automatically sends job context to ElevenLabs using agent overrides:
                </p>
                <pre className="text-xs overflow-x-auto bg-muted p-4 rounded-lg">
{`// Automatic payload sent to ElevenLabs API
{
  "agent": {
    "prompt": {
      "prompt": "INTERVIEW CONTEXT:\\n\\nPosition: Senior Software Engineer\\nCompany: Tech Corp\\nLocation: San Francisco, CA\\nJob Type: full-time\\nSalary Range: $150k-$200k\\n\\nJob Description:\\n[Full description]\\n\\nKey Requirements:\\n1. 5+ years React experience\\n2. TypeScript expertise\\n3. Cloud platform experience\\n...\\n\\nYOUR ROLE AS INTERVIEWER WITH COMPLETE SECURITY FLOW:\\n[6-step interview protocol with security checks]"
    },
    "first_message": "Hello! I'm the AI interviewer for the Senior Software Engineer position at Tech Corp. Before we begin..."
  }
}`}
                </pre>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Frontend Integration Example</h4>
                <pre className="text-xs overflow-x-auto bg-muted p-4 rounded-lg">
{`import { VoiceInterviewAgent } from '@/components/voice/VoiceInterviewAgent';

// In your application flow after user applies
<VoiceInterviewAgent
  jobId={selectedJob.id}
  jobTitle={selectedJob.title}
  companyName={selectedJob.company}
  mode="specific"
  onComplete={(result) => {
    console.log('Interview completed:', result);
  }}
/>`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
