import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Check, X, Activity } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';

export const VoiceAgentManager = () => {
  const { toast } = useToast();
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);

  const testConnection = async () => {
    setTesting(true);
    setTestResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('elevenlabs-signed-url', {
        body: {}
      });

      if (error) throw error;

      if (data?.signed_url) {
        setTestResult('success');
        toast({
          title: "Connection Successful",
          description: "ElevenLabs agent is configured correctly.",
        });
      } else {
        throw new Error('No signed URL received');
      }
    } catch (error: any) {
      console.error('Test failed:', error);
      setTestResult('error');
      toast({
        title: "Connection Failed",
        description: error.message || "Unable to connect to ElevenLabs API.",
        variant: "destructive",
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Voice Agent Configuration</CardTitle>
          <CardDescription>
            Manage your ElevenLabs conversational AI integration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Connection Status */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center gap-3">
              <Activity className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Connection Status</p>
                <p className="text-sm text-muted-foreground">
                  Test your ElevenLabs API connection
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {testResult === 'success' && (
                <Badge variant="default" className="gap-1">
                  <Check className="w-3 h-3" />
                  Connected
                </Badge>
              )}
              {testResult === 'error' && (
                <Badge variant="destructive" className="gap-1">
                  <X className="w-3 h-3" />
                  Failed
                </Badge>
              )}
              <Button
                onClick={testConnection}
                disabled={testing}
                variant="outline"
              >
                {testing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Testing...
                  </>
                ) : (
                  'Test Connection'
                )}
              </Button>
            </div>
          </div>

          {/* Configuration Info */}
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg space-y-2">
              <h4 className="font-medium">Required Environment Variables</h4>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>ELEVENLABS_API_KEY - Your ElevenLabs API key</li>
                <li>ELEVENLABS_AGENT_ID - Your conversational AI agent ID</li>
              </ul>
            </div>

            <div className="p-4 bg-muted rounded-lg space-y-2">
              <h4 className="font-medium">Setup Instructions</h4>
              <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                <li>Create an account at elevenlabs.io</li>
                <li>Create a conversational AI agent in the dashboard</li>
                <li>Copy your API key and agent ID</li>
                <li>Add them as Supabase secrets</li>
                <li>Test the connection above</li>
              </ol>
            </div>
          </div>

          {/* Rate Limits */}
          <div className="p-4 border rounded-lg">
            <h4 className="font-medium mb-2">Rate Limits</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Authenticated Users</p>
                <p className="font-medium">50 sessions / day</p>
              </div>
              <div>
                <p className="text-muted-foreground">Anonymous Users</p>
                <p className="font-medium">10 sessions / hour</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Documentation</CardTitle>
          <CardDescription>
            Links to help you configure and troubleshoot
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <a
            href="https://elevenlabs.io/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="block p-3 border rounded-lg hover:bg-muted transition-colors"
          >
            <p className="font-medium">ElevenLabs Documentation</p>
            <p className="text-sm text-muted-foreground">Official API documentation</p>
          </a>
          <a
            href="https://supabase.com/dashboard/project/shfmhmreawwfjbaeiogp/settings/functions"
            target="_blank"
            rel="noopener noreferrer"
            className="block p-3 border rounded-lg hover:bg-muted transition-colors"
          >
            <p className="font-medium">Manage Secrets</p>
            <p className="text-sm text-muted-foreground">Add API keys in Supabase</p>
          </a>
        </CardContent>
      </Card>
    </div>
  );
};
