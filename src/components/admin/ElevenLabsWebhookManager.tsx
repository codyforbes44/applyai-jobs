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
            Manage webhook endpoints for ElevenLabs voice agent integrations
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
              <ol className="space-y-3 list-decimal list-inside">
                <li className="text-sm">
                  Copy the webhook URL above
                </li>
                <li className="text-sm">
                  Go to your ElevenLabs voice agent configuration
                </li>
                <li className="text-sm">
                  Add the webhook URL as a client tool or integration endpoint
                </li>
                <li className="text-sm">
                  Configure the agent to send <code className="text-xs bg-muted px-1 py-0.5 rounded">job_id</code> when requesting job information
                </li>
                <li className="text-sm">
                  Test the integration using the Testing tab
                </li>
              </ol>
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
                <h3 className="font-semibold">Use Cases</h3>
                <ul className="space-y-2 list-disc list-inside text-sm">
                  <li>Voice-based job search and recommendations</li>
                  <li>Interactive job description delivery</li>
                  <li>Real-time job information queries</li>
                  <li>Voice-enabled application assistance</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Webhook Capabilities</h3>
                <ul className="space-y-2 list-disc list-inside text-sm">
                  <li>Retrieve detailed job information by ID</li>
                  <li>Access job requirements, qualifications, and benefits</li>
                  <li>Get salary range and location information</li>
                  <li>Track conversation context with optional conversation_id</li>
                  <li>Automatic logging of all voice interactions</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Data Returned</h3>
                <ul className="space-y-2 list-disc list-inside text-sm">
                  <li>Job title, company, and description</li>
                  <li>Required skills and qualifications</li>
                  <li>Salary range and employment type</li>
                  <li>Location and remote work options</li>
                  <li>Application instructions and deadlines</li>
                  <li>Company information and benefits</li>
                </ul>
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
            <CardContent>
              <pre className="text-xs overflow-x-auto bg-muted p-4 rounded-lg">
{`// In your ElevenLabs agent configuration
clientTools: {
  getJobInformation: async (params: { jobId: string }) => {
    const response = await fetch(
      '${webhookUrl || getWebhookUrl()}',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job_id: params.jobId })
      }
    );
    return await response.json();
  }
}`}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
