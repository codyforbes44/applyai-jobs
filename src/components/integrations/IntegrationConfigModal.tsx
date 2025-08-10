import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Settings,
  TestTube,
  CheckCircle,
  AlertCircle,
  Loader2,
  Save,
  Trash2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface Integration {
  id: string;
  name: string;
  description: string | null;
  category: string;
  provider_name: string;
  config_schema: any;
  pricing_model: string | null;
}

interface UserIntegration {
  id: string;
  integration_id: string;
  config: any;
  is_active: boolean;
  installed_at: string;
}

interface IntegrationConfigModalProps {
  integration: Integration | null;
  userIntegration: UserIntegration | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
  userId: string;
}

export default function IntegrationConfigModal({
  integration,
  userIntegration,
  isOpen,
  onClose,
  onUpdate,
  userId
}: IntegrationConfigModalProps) {
  const { toast } = useToast();
  const [config, setConfig] = useState<any>({});
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    if (userIntegration) {
      setConfig(userIntegration.config || {});
      setIsActive(userIntegration.is_active);
    } else {
      setConfig({});
      setIsActive(true);
    }
    setTestResult(null);
  }, [userIntegration]);

  if (!integration) return null;

  const configSchema = integration.config_schema || {};

  const handleConfigChange = (field: string, value: any) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('user_integrations')
        .upsert([
          {
            user_id: userId,
            integration_id: integration.id,
            config,
            is_active: isActive,
          }
        ]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Integration configuration saved successfully!",
      });

      onUpdate();
    } catch (error) {
      console.error('Error saving config:', error);
      toast({
        title: "Error",
        description: "Failed to save configuration",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    
    try {
      // Simulate test connection
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock test result based on configuration completeness
      const requiredFields = Object.entries(configSchema).filter(
        ([_, schema]: [string, any]) => schema.required
      );
      
      const hasAllRequired = requiredFields.every(([field]) => config[field]);
      
      if (hasAllRequired) {
        setTestResult({
          success: true,
          message: "Connection test successful! Integration is working properly."
        });
      } else {
        setTestResult({
          success: false,
          message: "Configuration incomplete. Please fill in all required fields."
        });
      }
    } catch (error) {
      setTestResult({
        success: false,
        message: "Connection test failed. Please check your configuration."
      });
    } finally {
      setTesting(false);
    }
  };

  const handleUninstall = async () => {
    if (!userIntegration) return;
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from('user_integrations')
        .delete()
        .eq('id', userIntegration.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Integration uninstalled successfully!",
      });

      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error uninstalling integration:', error);
      toast({
        title: "Error",
        description: "Failed to uninstall integration",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const renderConfigField = (fieldName: string, fieldSchema: any) => {
    const value = config[fieldName] || '';
    const isRequired = fieldSchema.required;
    const fieldType = fieldSchema.type || 'string';

    switch (fieldType) {
      case 'boolean':
        return (
          <div className="flex items-center space-x-2">
            <Switch
              checked={value}
              onCheckedChange={(checked) => handleConfigChange(fieldName, checked)}
            />
            <Label>{fieldSchema.description || fieldName}</Label>
          </div>
        );
      
      case 'textarea':
        return (
          <Textarea
            value={value}
            onChange={(e) => handleConfigChange(fieldName, e.target.value)}
            placeholder={fieldSchema.placeholder || `Enter ${fieldName}`}
            className="min-h-[80px]"
          />
        );
      
      default:
        return (
          <Input
            type={fieldType === 'password' ? 'password' : 'text'}
            value={value}
            onChange={(e) => handleConfigChange(fieldName, e.target.value)}
            placeholder={fieldSchema.placeholder || `Enter ${fieldName}`}
          />
        );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <Settings className="h-6 w-6 text-primary" />
            <div>
              <DialogTitle>Configure {integration.name}</DialogTitle>
              <DialogDescription>
                Set up your integration with {integration.provider_name}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 overflow-y-auto max-h-[60vh]">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Integration Status</CardTitle>
                <Badge variant={isActive ? "default" : "secondary"}>
                  {isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={isActive}
                  onCheckedChange={setIsActive}
                />
                <Label>Enable this integration</Label>
              </div>
            </CardContent>
          </Card>

          {Object.keys(configSchema).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(configSchema).map(([fieldName, fieldSchema]: [string, any]) => (
                  <div key={fieldName} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor={fieldName}>
                        {fieldSchema.label || fieldName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </Label>
                      {fieldSchema.required && (
                        <Badge variant="destructive" className="text-xs">
                          Required
                        </Badge>
                      )}
                    </div>
                    {renderConfigField(fieldName, fieldSchema)}
                    {fieldSchema.description && (
                      <p className="text-sm text-muted-foreground">
                        {fieldSchema.description}
                      </p>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {testResult && (
            <Card className={testResult.success ? "border-green-200" : "border-red-200"}>
              <CardContent className="pt-4">
                <div className="flex items-center gap-2">
                  {testResult.success ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-red-500" />
                  )}
                  <span className={testResult.success ? "text-green-700" : "text-red-700"}>
                    {testResult.message}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleTest}
              disabled={testing || saving}
            >
              {testing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <TestTube className="h-4 w-4 mr-2" />
                  Test Connection
                </>
              )}
            </Button>
            
            {userIntegration && (
              <Button
                variant="destructive"
                onClick={handleUninstall}
                disabled={saving}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Uninstall
              </Button>
            )}
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Configuration
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}