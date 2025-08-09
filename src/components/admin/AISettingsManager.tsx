import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useAiSettings } from "@/hooks/useAiSettings";
import { Brain, Settings, Save, Eye, TestTube, Zap, Plus, Trash2, Edit } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";

interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  template: string;
  category: 'screening' | 'interview' | 'evaluation';
  isDefault: boolean;
}

const AISettingsManager = () => {
  const {
    settings,
    loading,
    error,
    updateSettings
  } = useAiSettings();
  const [saving, setSaving] = useState(false);
  const [testingAI, setTestingAI] = useState(false);
  const [forcingOpenAI, setForcingOpenAI] = useState(false);
  const [diagnosticsRunning, setDiagnosticsRunning] = useState(false);
  const [promptTemplates, setPromptTemplates] = useState<PromptTemplate[]>([]);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    description: '',
    template: '',
    category: 'interview' as const
  });
  const [editingTemplate, setEditingTemplate] = useState<PromptTemplate | null>(null);
  const { toast } = useToast();

  // Local state for form
  const [formData, setFormData] = useState({
    default_ai_provider: 'openai' as 'openai' | 'anthropic' | 'applyai',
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

  // Load prompt templates
  useEffect(() => {
    loadPromptTemplates();
  }, []);

  const loadPromptTemplates = () => {
    // In a real app, this would load from database
    const mockTemplates: PromptTemplate[] = [
      {
        id: '1',
        name: 'Technical Interview',
        description: 'Standard technical interview questions',
        template: 'You are conducting a technical interview for a {{job_title}} position at {{company}}. Ask relevant technical questions based on: {{requirements}}',
        category: 'interview',
        isDefault: true
      },
      {
        id: '2', 
        name: 'Behavioral Assessment',
        description: 'Focus on soft skills and cultural fit',
        template: 'Conduct a behavioral interview focusing on cultural fit for {{company}}. Explore teamwork, communication, and problem-solving abilities.',
        category: 'interview',
        isDefault: false
      },
      {
        id: '3',
        name: 'Initial Screening',
        description: 'Quick qualification check',
        template: 'Perform initial screening for {{job_title}}. Verify basic qualifications: {{requirements}}. Keep it brief and focused.',
        category: 'screening',
        isDefault: true
      }
    ];
    setPromptTemplates(mockTemplates);
  };

  const saveTemplate = () => {
    if (!newTemplate.name || !newTemplate.template) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    const template: PromptTemplate = {
      id: Date.now().toString(),
      ...newTemplate,
      isDefault: false
    };

    setPromptTemplates(prev => [...prev, template]);
    setNewTemplate({ name: '', description: '', template: '', category: 'interview' });
    
    toast({
      title: "Success",
      description: "Prompt template saved successfully"
    });
  };

  const deleteTemplate = (id: string) => {
    setPromptTemplates(prev => prev.filter(t => t.id !== id));
    toast({
      title: "Success", 
      description: "Template deleted successfully"
    });
  };

  const setDefaultTemplate = (id: string, category: string) => {
    setPromptTemplates(prev => prev.map(t => ({
      ...t,
      isDefault: t.id === id && t.category === category
    })));
    
    toast({
      title: "Success",
      description: "Default template updated"
    });
  };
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
      const {
        data,
        error
      } = await supabase.functions.invoke('ai-test-connection', {
        body: {
          test: true
        }
      });
      if (error) {
        throw new Error(error.message || 'Connection test failed');
      }
      if (data.success) {
        toast({
          title: "Success",
          description: `${formData.default_ai_provider.toUpperCase()} connection is working properly`
        });
      } else {
        throw new Error(data.error || 'Connection test failed');
      }
    } catch (error) {
      console.error('AI connection test failed:', error);
      toast({
        title: "Connection Failed",
        description: `Unable to connect to ${formData.default_ai_provider.toUpperCase()}. Check your API keys.`,
        variant: "destructive"
      });
    } finally {
      setTestingAI(false);
    }
  };

  const forceOpenAI = async () => {
    setForcingOpenAI(true);
    try {
      const success = await updateSettings({ ...formData, default_ai_provider: 'openai' });
      if (success) {
        setFormData(prev => ({ ...prev, default_ai_provider: 'openai' }));
        toast({ title: "OpenAI enforced", description: "Default provider set to OpenAI for all AI features." });
      } else {
        throw new Error('Failed to update settings');
      }
    } catch (e) {
      console.error(e);
      toast({ title: "Error", description: "Could not set provider to OpenAI.", variant: "destructive" });
    } finally {
      setForcingOpenAI(false);
    }
  };

  const runDiagnostics = async () => {
    setDiagnosticsRunning(true);
    try {
      // 1) Connection test
      const { data: connData, error: connError } = await supabase.functions.invoke('ai-test-connection', { body: { test: true } });
      if (connError || !connData?.success) throw new Error('AI connection test failed');
      toast({ title: "Connection OK", description: `${(connData.provider || 'openai').toUpperCase()} responded.` });

      // 2) Job matching test
      const { data: matchData, error: matchError } = await supabase.functions.invoke('ai-job-matching', {
        body: {
          candidateProfile: { skills: ['JavaScript', 'React'], experience_years: 3 },
          jobRequirements: { title: 'Frontend Developer', requirements: ['React', 'TypeScript', 'UI'], company: 'Acme' }
        }
      });
      if (matchError) throw new Error('Job matching failed');
      const overall = Math.round((matchData?.overallMatch ?? matchData?.overall_match ?? 0));
      toast({ title: "Job Matching OK", description: `Overall match: ${overall}%` });

      // 3) JD optimization test
      const { data: jdData, error: jdError } = await supabase.functions.invoke('optimize-job-description', {
        body: { jobDescription: 'We need a frontend dev to build UI components.', industry: 'Software' }
      });
      if (jdError || !jdData?.optimizedDescription) throw new Error('JD optimization failed');
      toast({ title: "JD Optimization OK", description: "Received optimized description." });

      toast({ title: "Diagnostics complete", description: "All core AI functions responded successfully." });
    } catch (e) {
      console.error('Diagnostics failed:', e);
      toast({ title: "Diagnostics failed", description: e instanceof Error ? e.message : 'Unknown error', variant: "destructive" });
    } finally {
      setDiagnosticsRunning(false);
    }
  };

  if (loading) {
    return <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>;
  }
  if (error || !settings) {
    return <Card>
        <CardContent className="p-6">
          <div className="text-center text-destructive">
            {error || "No AI settings found. Please contact support."}
          </div>
        </CardContent>
      </Card>;
  }
  return (
    <div className="w-full space-y-6">
      <Tabs defaultValue="settings" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="settings">AI Settings</TabsTrigger>
          <TabsTrigger value="templates">Prompt Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="space-y-6">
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
                <Select value={formData.default_ai_provider} onValueChange={(value: 'openai' | 'anthropic' | 'applyai') => setFormData({
                ...formData,
                default_ai_provider: value
              })}>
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
                    <SelectItem value="applyai">
                      <div className="flex items-center gap-2">
                        ApplyAI <Badge variant="secondary">Custom GPT</Badge>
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
                <Select value={formData.interview_duration.toString()} onValueChange={value => setFormData({
                ...formData,
                interview_duration: parseInt(value)
              })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="8">8 minutes</SelectItem>
                    <SelectItem value="12">12 minutes</SelectItem>
                    <SelectItem value="16">16 minutes</SelectItem>
                    <SelectItem value="20">20 minutes</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  Recommended duration based on industry standards and optimal candidate experience.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 items-center">
                <Button onClick={testAIConnection} disabled={testingAI} variant="outline" size="sm">
                  <TestTube className="h-4 w-4 mr-2" />
                  {testingAI ? "Testing..." : "Test Connection"}
                </Button>
                <Button onClick={forceOpenAI} disabled={forcingOpenAI} variant="secondary" size="sm">
                  <Zap className="h-4 w-4 mr-2" />
                  {forcingOpenAI ? "Applying..." : "Force OpenAI Globally"}
                </Button>
                <Button onClick={runDiagnostics} disabled={diagnosticsRunning} variant="outline" size="sm">
                  <Eye className="h-4 w-4 mr-2" />
                  {diagnosticsRunning ? "Running..." : "Run AI Diagnostics"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving} size="lg">
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          {/* Create New Template */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Create Custom Prompt Template
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Template Name</Label>
                  <Input
                    placeholder="e.g., Senior Engineer Interview"
                    value={newTemplate.name}
                    onChange={(e) => setNewTemplate(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={newTemplate.category} onValueChange={(value: any) => setNewTemplate(prev => ({ ...prev, category: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="screening">Screening</SelectItem>
                      <SelectItem value="interview">Interview</SelectItem>
                      <SelectItem value="evaluation">Evaluation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  placeholder="Brief description of when to use this template"
                  value={newTemplate.description}
                  onChange={(e) => setNewTemplate(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Prompt Template</Label>
                <Textarea
                  placeholder="Your AI prompt template. Use {{variable}} for dynamic content like {{job_title}}, {{company}}, {{requirements}}"
                  value={newTemplate.template}
                  onChange={(e) => setNewTemplate(prev => ({ ...prev, template: e.target.value }))}
                  rows={6}
                />
                <p className="text-xs text-muted-foreground">
                  Available variables: &#123;&#123;job_title&#125;&#125;, &#123;&#123;company&#125;&#125;, &#123;&#123;requirements&#125;&#125;, &#123;&#123;candidate_name&#125;&#125;
                </p>
              </div>
              
              <Button onClick={saveTemplate} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Save Template
              </Button>
            </CardContent>
          </Card>

          {/* Existing Templates */}
          <div className="space-y-4">
            {['screening', 'interview', 'evaluation'].map(category => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="capitalize">{category} Templates</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {promptTemplates.filter(t => t.category === category).map(template => (
                    <div key={template.id} className="p-4 border rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{template.name}</h4>
                          {template.isDefault && <Badge variant="default" className="text-xs">Default</Badge>}
                        </div>
                        <div className="flex items-center gap-2">
                          {!template.isDefault && (
                            <Button size="sm" variant="outline" onClick={() => setDefaultTemplate(template.id, category)}>
                              Set Default
                            </Button>
                          )}
                          <Button size="sm" variant="ghost" onClick={() => deleteTemplate(template.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{template.description}</p>
                      <div className="text-xs font-mono bg-accent/50 p-2 rounded">
                        {template.template.substring(0, 120)}...
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
export default AISettingsManager;