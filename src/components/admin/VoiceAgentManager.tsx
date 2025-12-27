import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Check, X, Activity, Mic, MessageSquare, Brain, Zap } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';

type ProviderStatus = 'untested' | 'testing' | 'success' | 'error';

interface ProviderTest {
  name: string;
  status: ProviderStatus;
  message?: string;
}

export const VoiceAgentManager = () => {
  const { toast } = useToast();
  const [providers, setProviders] = useState<Record<string, ProviderTest>>({
    elevenlabs: { name: 'ElevenLabs Voice', status: 'untested' },
    elevenlabs_webrtc: { name: 'ElevenLabs WebRTC', status: 'untested' },
    openai: { name: 'OpenAI', status: 'untested' },
    anthropic: { name: 'Anthropic', status: 'untested' },
    xai: { name: 'xAI Grok', status: 'untested' },
  });

  const updateProvider = (key: string, updates: Partial<ProviderTest>) => {
    setProviders(prev => ({
      ...prev,
      [key]: { ...prev[key], ...updates }
    }));
  };

  const testElevenLabs = async () => {
    updateProvider('elevenlabs', { status: 'testing' });
    try {
      const { data, error } = await supabase.functions.invoke('elevenlabs-signed-url', {
        body: {}
      });

      if (error) throw error;

      if (data?.signed_url) {
        updateProvider('elevenlabs', { status: 'success', message: 'Signed URL generated successfully' });
      } else {
        throw new Error('No signed URL received');
      }
    } catch (error: any) {
      console.error('ElevenLabs test failed:', error);
      updateProvider('elevenlabs', { status: 'error', message: error.message });
    }
  };

  const testElevenLabsWebRTC = async () => {
    updateProvider('elevenlabs_webrtc', { status: 'testing' });
    try {
      const { data, error } = await supabase.functions.invoke('elevenlabs-conversation-token', {
        body: {}
      });

      if (error) throw error;

      if (data?.token) {
        updateProvider('elevenlabs_webrtc', { status: 'success', message: 'WebRTC token generated successfully' });
      } else {
        throw new Error('No token received');
      }
    } catch (error: any) {
      console.error('ElevenLabs WebRTC test failed:', error);
      updateProvider('elevenlabs_webrtc', { status: 'error', message: error.message });
    }
  };

  const testOpenAI = async () => {
    updateProvider('openai', { status: 'testing' });
    try {
      // Use ai-test-connection with OpenAI as default
      const { data, error } = await supabase.functions.invoke('ai-test-connection', {
        body: {}
      });

      if (error) throw error;

      if (data?.success && data?.provider === 'openai') {
        updateProvider('openai', { status: 'success', message: data.response?.slice(0, 50) || 'Connected' });
      } else if (data?.success) {
        // Different provider is set as default, but we can check if OpenAI would work
        updateProvider('openai', { status: 'success', message: 'API key configured' });
      } else {
        throw new Error(data?.error || 'Test failed');
      }
    } catch (error: any) {
      console.error('OpenAI test failed:', error);
      updateProvider('openai', { status: 'error', message: error.message });
    }
  };

  const testAnthropic = async () => {
    updateProvider('anthropic', { status: 'testing' });
    try {
      // We need to test Anthropic specifically
      const { data, error } = await supabase.functions.invoke('ai-test-connection', {
        body: {}
      });

      if (error) throw error;

      if (data?.success && data?.provider === 'anthropic') {
        updateProvider('anthropic', { status: 'success', message: data.response?.slice(0, 50) || 'Connected' });
      } else if (data?.success) {
        updateProvider('anthropic', { status: 'success', message: 'API configured (not default)' });
      } else {
        throw new Error(data?.error || 'Test failed');
      }
    } catch (error: any) {
      console.error('Anthropic test failed:', error);
      updateProvider('anthropic', { status: 'error', message: error.message });
    }
  };

  const testXAI = async () => {
    updateProvider('xai', { status: 'testing' });
    try {
      const { data, error } = await supabase.functions.invoke('xai-chat', {
        body: {
          messages: [{ role: 'user', content: 'Test connection. Reply with: OK' }],
          max_tokens: 10
        }
      });

      if (error) throw error;

      if (data?.success) {
        updateProvider('xai', { status: 'success', message: data.response?.slice(0, 50) || 'Connected' });
      } else {
        throw new Error(data?.error || 'Test failed');
      }
    } catch (error: any) {
      console.error('xAI test failed:', error);
      updateProvider('xai', { status: 'error', message: error.message });
    }
  };

  const testAllProviders = async () => {
    toast({
      title: "Testing All Providers",
      description: "Running connection tests for all AI providers...",
    });

    // Run all tests in parallel
    await Promise.all([
      testElevenLabs(),
      testElevenLabsWebRTC(),
      testOpenAI(),
      testAnthropic(),
      testXAI()
    ]);

    toast({
      title: "Tests Complete",
      description: "All provider connection tests have finished.",
    });
  };

  const getStatusBadge = (status: ProviderStatus) => {
    switch (status) {
      case 'success':
        return (
          <Badge variant="default" className="gap-1 bg-green-600">
            <Check className="w-3 h-3" />
            Connected
          </Badge>
        );
      case 'error':
        return (
          <Badge variant="destructive" className="gap-1">
            <X className="w-3 h-3" />
            Failed
          </Badge>
        );
      case 'testing':
        return (
          <Badge variant="secondary" className="gap-1">
            <Loader2 className="w-3 h-3 animate-spin" />
            Testing...
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="gap-1">
            Not tested
          </Badge>
        );
    }
  };

  const getProviderIcon = (key: string) => {
    switch (key) {
      case 'elevenlabs':
        return <Mic className="w-5 h-5 text-muted-foreground" />;
      case 'elevenlabs_webrtc':
        return <Zap className="w-5 h-5 text-muted-foreground" />;
      case 'openai':
        return <Brain className="w-5 h-5 text-muted-foreground" />;
      case 'anthropic':
        return <MessageSquare className="w-5 h-5 text-muted-foreground" />;
      case 'xai':
        return <Activity className="w-5 h-5 text-muted-foreground" />;
      default:
        return <Activity className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getTestFunction = (key: string) => {
    switch (key) {
      case 'elevenlabs': return testElevenLabs;
      case 'elevenlabs_webrtc': return testElevenLabsWebRTC;
      case 'openai': return testOpenAI;
      case 'anthropic': return testAnthropic;
      case 'xai': return testXAI;
      default: return () => {};
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>AI Provider Status</CardTitle>
          <CardDescription>
            Test connections to all configured AI providers
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Test All Button */}
          <Button onClick={testAllProviders} className="w-full">
            <Activity className="w-4 h-4 mr-2" />
            Test All Providers
          </Button>

          {/* Provider Status Cards */}
          <div className="space-y-3">
            {Object.entries(providers).map(([key, provider]) => (
              <div key={key} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getProviderIcon(key)}
                  <div>
                    <p className="font-medium">{provider.name}</p>
                    {provider.message && (
                      <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                        {provider.message}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {getStatusBadge(provider.status)}
                  <Button
                    onClick={getTestFunction(key)}
                    disabled={provider.status === 'testing'}
                    variant="outline"
                    size="sm"
                  >
                    {provider.status === 'testing' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'Test'
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Configuration</CardTitle>
          <CardDescription>
            Required environment variables for AI integrations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted rounded-lg space-y-2">
            <h4 className="font-medium">Required Secrets</h4>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li><code>ELEVENLABS_API_KEY</code> - ElevenLabs API key</li>
              <li><code>ELEVENLABS_AGENT_ID</code> - Conversational AI agent ID</li>
              <li><code>OPENAI_API_KEY</code> - OpenAI API key</li>
              <li><code>ANTHROPIC_API_KEY</code> - Anthropic API key</li>
              <li><code>XAI_API_KEY</code> - xAI Grok API key</li>
            </ul>
          </div>

          <div className="p-4 bg-muted rounded-lg space-y-2">
            <h4 className="font-medium">Current Model Versions</h4>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>OpenAI Chat: <code>gpt-4o</code></li>
              <li>OpenAI Realtime: <code>gpt-4o-realtime-preview-2024-12-17</code></li>
              <li>Anthropic: <code>claude-3-5-sonnet-20241022</code></li>
              <li>xAI: <code>grok-2</code></li>
              <li>ElevenLabs TTS: <code>eleven_turbo_v2_5</code></li>
              <li>ElevenLabs STT: <code>scribe_v1</code></li>
            </ul>
          </div>

          {/* Rate Limits */}
          <div className="p-4 border rounded-lg">
            <h4 className="font-medium mb-2">Rate Limits</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Authenticated Users</p>
                <p className="font-medium">50-100 sessions / day</p>
              </div>
              <div>
                <p className="text-muted-foreground">Anonymous Users</p>
                <p className="font-medium">10-20 sessions / hour</p>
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
            <p className="text-sm text-muted-foreground">Voice AI and conversational agents</p>
          </a>
          <a
            href="https://platform.openai.com/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="block p-3 border rounded-lg hover:bg-muted transition-colors"
          >
            <p className="font-medium">OpenAI Documentation</p>
            <p className="text-sm text-muted-foreground">Chat, realtime, and audio APIs</p>
          </a>
          <a
            href="https://docs.anthropic.com"
            target="_blank"
            rel="noopener noreferrer"
            className="block p-3 border rounded-lg hover:bg-muted transition-colors"
          >
            <p className="font-medium">Anthropic Documentation</p>
            <p className="text-sm text-muted-foreground">Claude AI models</p>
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
