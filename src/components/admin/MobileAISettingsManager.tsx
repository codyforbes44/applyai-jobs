import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Save, Brain, Mic, Clock } from "lucide-react";
import { useState } from "react";

export const MobileAISettingsManager = () => {
  const [settings, setSettings] = useState({
    model: 'gpt-4',
    voiceEnabled: true,
    interviewDuration: 30,
    questionCount: 8,
    adaptiveQuestioning: true,
    biasDetection: true
  });

  const handleSave = () => {
    // Save settings logic
    console.log('Saving settings:', settings);
  };

  return (
    <div className="space-y-4">
      {/* AI Model Settings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Brain className="h-4 w-4" />
            AI Model Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-sm">AI Model</Label>
            <div className="flex gap-2 mt-1">
              <Badge variant={settings.model === 'gpt-4' ? 'default' : 'outline'} className="text-xs">
                GPT-4
              </Badge>
              <Badge variant={settings.model === 'gpt-3.5' ? 'default' : 'outline'} className="text-xs">
                GPT-3.5
              </Badge>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Label className="text-sm">Voice AI Enabled</Label>
            <Switch 
              checked={settings.voiceEnabled}
              onCheckedChange={(checked) => setSettings({...settings, voiceEnabled: checked})}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label className="text-sm">Adaptive Questioning</Label>
            <Switch 
              checked={settings.adaptiveQuestioning}
              onCheckedChange={(checked) => setSettings({...settings, adaptiveQuestioning: checked})}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label className="text-sm">Bias Detection</Label>
            <Switch 
              checked={settings.biasDetection}
              onCheckedChange={(checked) => setSettings({...settings, biasDetection: checked})}
            />
          </div>
        </CardContent>
      </Card>

      {/* Interview Settings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Interview Parameters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-sm mb-2 block">
              Interview Duration: {settings.interviewDuration} minutes
            </Label>
            <Slider
              value={[settings.interviewDuration]}
              onValueChange={([value]) => setSettings({...settings, interviewDuration: value})}
              min={15}
              max={60}
              step={5}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>15 min</span>
              <span>60 min</span>
            </div>
          </div>

          <div>
            <Label className="text-sm mb-2 block">
              Number of Questions: {settings.questionCount}
            </Label>
            <Slider
              value={[settings.questionCount]}
              onValueChange={([value]) => setSettings({...settings, questionCount: value})}
              min={5}
              max={15}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>5</span>
              <span>15</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Voice Settings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Mic className="h-4 w-4" />
            Voice Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label htmlFor="voice-model" className="text-sm">Voice Model</Label>
            <Input
              id="voice-model"
              value="ElevenLabs Professional"
              className="mt-1"
              readOnly
            />
          </div>
          
          <div>
            <Label htmlFor="voice-speed" className="text-sm">Speaking Speed</Label>
            <Input
              id="voice-speed"
              value="Normal"
              className="mt-1"
              readOnly
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="pt-4">
        <Button onClick={handleSave} className="w-full h-12 text-base font-medium">
          <Save className="h-4 w-4 mr-2" />
          Save AI Settings
        </Button>
      </div>
    </div>
  );
};