import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Save, Brain, TestTube } from "lucide-react";
import { useState, useEffect } from "react";
import { useAiSettings } from "@/hooks/useAiSettings";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export const MobileAISettingsManager = () => {
  const { settings, loading, updateSettings } = useAiSettings();
  const [saving, setSaving] = useState(false);
  const [testingAI, setTestingAI] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    default_ai_provider: 'openai' as 'openai' | 'anthropic' | 'applyai' | 'xai',
    voice_enabled: true,
    auto_screening: true,
    interview_duration: 40
  });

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
        description: "AI settings updated successfully"
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to save AI settings",
        variant: "destructive"
      });
    }
    setSaving(false);
  };

  const testAIConnection = async () => {
    setTestingAI(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-test-connection', {
        body: { test: true }
      });
      
      if (error) throw new Error(error.message || 'Connection test failed');
      
      if (data.success) {
        toast({
          title: "Success",
          description: `${formData.default_ai_provider.toUpperCase()} connection is working properly`
        });
      } else {
        throw new Error(data.error || 'Connection test failed');
      }
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: `Unable to connect to ${formData.default_ai_provider.toUpperCase()}. Check your API keys.`,
        variant: "destructive"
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

  return (
    <div className="space-y-4">
      {/* AI Provider Configuration */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Brain className="h-4 w-4" />
            AI Provider
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-sm mb-2 block">Select AI Model Provider</Label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setFormData({ ...formData, default_ai_provider: 'openai' })}
                className={`p-3 rounded-lg border-2 transition-all ${
                  formData.default_ai_provider === 'openai'
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className="text-sm font-medium">OpenAI</div>
                <Badge variant="secondary" className="text-xs mt-1">GPT-4.1</Badge>
              </button>
              
              <button
                onClick={() => setFormData({ ...formData, default_ai_provider: 'anthropic' })}
                className={`p-3 rounded-lg border-2 transition-all ${
                  formData.default_ai_provider === 'anthropic'
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className="text-sm font-medium">Anthropic</div>
                <Badge variant="secondary" className="text-xs mt-1">Claude</Badge>
              </button>
              
              <button
                onClick={() => setFormData({ ...formData, default_ai_provider: 'applyai' })}
                className={`p-3 rounded-lg border-2 transition-all ${
                  formData.default_ai_provider === 'applyai'
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className="text-sm font-medium">ApplyAI</div>
                <Badge variant="secondary" className="text-xs mt-1">Custom</Badge>
              </button>
              
              <button
                onClick={() => setFormData({ ...formData, default_ai_provider: 'xai' })}
                className={`p-3 rounded-lg border-2 transition-all ${
                  formData.default_ai_provider === 'xai'
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className="text-sm font-medium">xAI</div>
                <Badge variant="secondary" className="text-xs mt-1">Grok-4</Badge>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Label className="text-sm">Voice AI Enabled</Label>
            <Switch 
              checked={formData.voice_enabled}
              onCheckedChange={(checked) => setFormData({ ...formData, voice_enabled: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label className="text-sm">Auto Screening</Label>
            <Switch 
              checked={formData.auto_screening}
              onCheckedChange={(checked) => setFormData({ ...formData, auto_screening: checked })}
            />
          </div>

          <Button 
            onClick={testAIConnection} 
            disabled={testingAI} 
            variant="outline" 
            className="w-full"
            size="sm"
          >
            <TestTube className="h-4 w-4 mr-2" />
            {testingAI ? "Testing..." : "Test Connection"}
          </Button>
        </CardContent>
      </Card>

      {/* Interview Duration */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Interview Duration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {[8, 12, 16, 20].map((duration) => (
              <button
                key={duration}
                onClick={() => setFormData({ ...formData, interview_duration: duration })}
                className={`p-3 rounded-lg border-2 transition-all ${
                  formData.interview_duration === duration
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className="text-sm font-medium">{duration} min</div>
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Recommended duration based on industry standards
          </p>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="pt-2 space-y-2">
        <Button 
          onClick={handleSave} 
          disabled={saving}
          className="w-full h-12 text-base font-medium"
        >
          <Save className="h-4 w-4 mr-2" />
          {saving ? "Saving..." : "Save AI Settings"}
        </Button>
      </div>
    </div>
  );
};