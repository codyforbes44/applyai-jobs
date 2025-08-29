
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useATSIntegration, ATS_PROVIDERS, ATSProvider } from '@/hooks/useATSIntegration';
import { CheckCircle } from 'lucide-react';

interface ATSSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  companyId?: string;
}

export function ATSSetupModal({ isOpen, onClose, companyId }: ATSSetupModalProps) {
  const [selectedProvider, setSelectedProvider] = useState<ATSProvider | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const { createIntegration } = useATSIntegration(companyId);

  const handleProviderSelect = (provider: ATSProvider) => {
    setSelectedProvider(provider);
    setFormData({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProvider || !companyId) return;

    try {
      setLoading(true);
      await createIntegration({
        company_id: companyId,
        ats_provider: selectedProvider.id,
        api_endpoint: formData.api_endpoint || formData.base_url || formData.tenant_url,
        sync_frequency: 3600, // 1 hour default
        sync_status: 'active',
        mapping_config: formData,
        is_active: true
      });
      onClose();
    } catch (error) {
      console.error('Failed to create integration:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add ATS Integration</DialogTitle>
        </DialogHeader>

        {!selectedProvider ? (
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Choose your ATS provider to get started
            </p>
            <div className="grid gap-4">
              {ATS_PROVIDERS.map((provider) => (
                <Card
                  key={provider.id}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handleProviderSelect(provider)}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{provider.name}</CardTitle>
                        <CardDescription>{provider.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {provider.features.map((feature) => (
                        <Badge key={feature} variant="secondary">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center gap-2 p-4 bg-muted rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="font-medium">{selectedProvider.name}</p>
                <p className="text-sm text-muted-foreground">{selectedProvider.description}</p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold">Configuration</h3>
              {selectedProvider.setup_fields.map((field) => (
                <div key={field.key} className="space-y-2">
                  <Label htmlFor={field.key}>
                    {field.label}
                    {field.required && <span className="text-destructive ml-1">*</span>}
                  </Label>
                  {field.type === 'select' ? (
                    <Select
                      value={formData[field.key] || ''}
                      onValueChange={(value) => setFormData(prev => ({
                        ...prev,
                        [field.key]: value
                      }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={`Select ${field.label}`} />
                      </SelectTrigger>
                      <SelectContent>
                        {field.options?.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      id={field.key}
                      type={field.type}
                      value={formData[field.key] || ''}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        [field.key]: e.target.value
                      }))}
                      placeholder={field.label}
                      required={field.required}
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedProvider(null)}
                className="flex-1"
              >
                Back
              </Button>
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? 'Creating...' : 'Create Integration'}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
