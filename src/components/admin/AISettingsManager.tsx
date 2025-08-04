
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAiSettings } from "@/hooks/useAiSettings";
import { Brain, Settings, Save, Eye, TestTube, Zap } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdvancedAIControls from "./AdvancedAIControls";

const AISettingsManager = () => {
  const { settings, loading, error, updateSettings } = useAiSettings();
  const [saving, setSaving] = useState(false);
  const [testingAI, setTestingAI] = useState(false);
  const { toast } = useToast();

  // Local state for form
  const [formData, setFormData] = useState({
    default_ai_provider: 'openai' as 'openai' | 'anthropic',
    voice_enabled: true as boolean,
    auto_screening: true as boolean,
    interview_duration: 40
  });

  // Update form data when settings load  
  useEffect(() => {
    if (settings) {
      setFormData({
        default_ai_provider: settings.default_ai_provider,
        voice_enabled: settings.voice_enabled,
        auto_screening: settings.auto_screening,
        interview_duration: settings.interview_duration
      });
    }
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    
    const success = await updateSettings(formData);
    
    if (success) {
      toast({
        title: "Success",
        description: "AI settings updated successfully",
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to save AI settings",
        variant: "destructive",
      });
    }
    
    setSaving(false);
  };

  const testAIConnection = async () => {
    setTestingAI(true);
    
    try {
      const response = await fetch(`https://shfmhmreawwfjbaeiogp.supabase.co/functions/v1/get-interview-questions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId: 'test',
          jobCategory: 'Test'
        })
      });

      const result = await response.json();
      
      if (result.success) {
        toast({
          title: "Success",
          description: `${formData.default_ai_provider.toUpperCase()} connection is working properly`,
        });
      } else {
        throw new Error(result.error || 'Connection test failed');
      }
    } catch (error) {
      console.error('AI connection test failed:', error);
      toast({
        title: "Connection Failed",
        description: `Unable to connect to ${formData.default_ai_provider.toUpperCase()}. Check your API keys.`,
        variant: "destructive",
      });
    } finally {
      setTestingAI(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !settings) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-destructive">
            {error || "No AI settings found. Please contact support."}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Tabs defaultValue="basic" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="basic" className="flex items-center gap-2">
          <Settings className="h-4 w-4" />
          Basic Settings
        </TabsTrigger>
        <TabsTrigger value="advanced" className="flex items-center gap-2">
          <Brain className="h-4 w-4" />
          Advanced AI
        </TabsTrigger>
      </TabsList>

      <TabsContent value="basic" className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" />
              <CardTitle>AI Provider Configuration</CardTitle>
            </div>
            <CardDescription>
              Configure which AI provider to use for interviews and screening
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="provider">Default AI Provider</Label>
              <Select
                value={formData.default_ai_provider}
                onValueChange={(value: 'openai' | 'anthropic') =>
                  setFormData({ ...formData, default_ai_provider: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="openai">
                    <div className="flex items-center gap-2">
                      OpenAI <Badge variant="secondary">GPT-4.1</Badge>
                    </div>
                  </SelectItem>
                  <SelectItem value="anthropic">
                    <div className="flex items-center gap-2">
                      Anthropic <Badge variant="secondary">Claude Sonnet</Badge>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                This provider will be used for all AI-powered features including interview evaluation and candidate screening.
              </p>
            </div>

            <div className="space-y-3">
              <Label htmlFor="duration">Interview Duration (minutes)</Label>
              <Select
                value={formData.interview_duration.toString()}
                onValueChange={(value) =>
                  setFormData({ ...formData, interview_duration: parseInt(value) })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="40">40 minutes</SelectItem>
                  <SelectItem value="60">60 minutes</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                Recommended duration based on industry standards and optimal candidate experience.
              </p>
            </div>

            <div className="flex justify-between items-center">
              <Button 
                onClick={testAIConnection}
                disabled={testingAI}
                variant="outline"
                size="sm"
              >
                <TestTube className="h-4 w-4 mr-2" />
                {testingAI ? "Testing..." : "Test Connection"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              <CardTitle>Feature Configuration</CardTitle>
            </div>
            <CardDescription>
              Enable or disable AI-powered features
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Voice Interviews</Label>
                <p className="text-sm text-muted-foreground">
                  Enable voice-based AI interviews using speech recognition and synthesis
                </p>
              </div>
              <Switch
                checked={formData.voice_enabled}
                onCheckedChange={(checked: boolean) =>
                  setFormData({ ...formData, voice_enabled: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Automatic Screening</Label>
                <p className="text-sm text-muted-foreground">
                  Automatically screen applications before interview scheduling
                </p>
              </div>
              <Switch
                checked={formData.auto_screening}
                onCheckedChange={(checked: boolean) =>
                  setFormData({ ...formData, auto_screening: checked })
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" />
              <CardTitle>Current Configuration Status</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium">AI Provider</p>
                <Badge variant="default" className="mt-1">
                  {formData.default_ai_provider.toUpperCase()}
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium">Interview Duration</p>
                <Badge variant="secondary" className="mt-1">
                  {formData.interview_duration} minutes
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium">Voice Interviews</p>
                <Badge variant={formData.voice_enabled ? "default" : "outline"} className="mt-1">
                  {formData.voice_enabled ? "Enabled" : "Disabled"}
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium">Auto Screening</p>
                <Badge variant={formData.auto_screening ? "default" : "outline"} className="mt-1">
                  {formData.auto_screening ? "Enabled" : "Disabled"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button 
            onClick={handleSave} 
            disabled={saving}
            size="lg"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </TabsContent>

      <TabsContent value="advanced">
        <AdvancedAIControls />
      </TabsContent>
    </Tabs>
  );
};

export default AISettingsManager;
