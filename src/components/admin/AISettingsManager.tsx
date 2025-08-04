import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Brain, Settings, Save } from "lucide-react";

interface AISettings {
  id: string;
  default_ai_provider: 'openai' | 'anthropic';
  voice_enabled: boolean;
  auto_screening: boolean;
  interview_duration: number;
  created_at: string;
  updated_at: string;
}

const AISettingsManager = () => {
  const [settings, setSettings] = useState<AISettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('ai_settings')
        .select('*')
        .maybeSingle();

      if (error) throw error;
      setSettings(data as AISettings);
    } catch (error) {
      console.error('Error loading AI settings:', error);
      toast({
        title: "Error",
        description: "Failed to load AI settings",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    if (!settings) return;
    setSaving(true);

    try {
      const { error } = await supabase
        .from('ai_settings')
        .update({
          default_ai_provider: settings.default_ai_provider,
          voice_enabled: settings.voice_enabled,
          auto_screening: settings.auto_screening,
          interview_duration: settings.interview_duration,
        })
        .eq('id', settings.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "AI settings updated successfully",
      });
    } catch (error) {
      console.error('Error saving AI settings:', error);
      toast({
        title: "Error",
        description: "Failed to save AI settings",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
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

  if (!settings) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            No AI settings found. Please contact support.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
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
              value={settings.default_ai_provider}
              onValueChange={(value: 'openai' | 'anthropic') =>
                setSettings({ ...settings, default_ai_provider: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="openai">
                  <div className="flex items-center gap-2">
                    OpenAI <Badge variant="secondary">GPT-4</Badge>
                  </div>
                </SelectItem>
                <SelectItem value="anthropic">
                  <div className="flex items-center gap-2">
                    Anthropic <Badge variant="secondary">Claude</Badge>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label htmlFor="duration">Interview Duration (minutes)</Label>
            <Select
              value={settings.interview_duration.toString()}
              onValueChange={(value) =>
                setSettings({ ...settings, interview_duration: parseInt(value) })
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
                Enable voice-based AI interviews using speech recognition
              </p>
            </div>
            <Switch
              checked={settings.voice_enabled}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, voice_enabled: checked })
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
              checked={settings.auto_screening}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, auto_screening: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button 
          onClick={saveSettings} 
          disabled={saving}
          variant="gradient"
          size="lg"
        >
          <Save className="h-4 w-4 mr-2" />
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  );
};

export default AISettingsManager;