
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useATSIntegration, ATS_PROVIDERS, ATSProvider } from '@/hooks/useATSIntegration';
import { CheckCircle } from 'lucide-react';
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogFooter,
} from '@/components/ui/responsive-dialog';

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
    <ResponsiveDialog open={isOpen} onOpenChange={onClose}>
      <ResponsiveDialogContent className="max-w-2xl">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>Add ATS Integration</ResponsiveDialogTitle>
        </ResponsiveDialogHeader>

        {!selectedProvider ? (
          <div className="space-y-4 px-1">
            <p className="text-muted-foreground text-sm sm:text-base">
              Choose your ATS provider to get started
            </p>
            <div className="grid gap-3 sm:gap-4">
              {ATS_PROVIDERS.map((provider) => (
                <Card
                  key={provider.id}
                  className="cursor-pointer hover:shadow-md transition-shadow active:scale-[0.99]"
                  onClick={() => handleProviderSelect(provider)}
                >
                  <CardHeader className="p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-base sm:text-lg">{provider.name}</CardTitle>
                        <CardDescription className="text-xs sm:text-sm">{provider.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                      {provider.features.map((feature) => (
                        <Badge key={feature} variant="secondary" className="text-xs">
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
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6 px-1">
            <div className="flex items-center gap-2 p-3 sm:p-4 bg-muted rounded-lg">
              <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0" />
              <div className="min-w-0">
                <p className="font-medium text-sm sm:text-base truncate">{selectedProvider.name}</p>
                <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">{selectedProvider.description}</p>
              </div>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <h3 className="font-semibold text-sm sm:text-base">Configuration</h3>
              {selectedProvider.setup_fields.map((field) => (
                <div key={field.key} className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor={field.key} className="text-sm">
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
                      <SelectTrigger className="h-11 sm:h-10">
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
                      className="h-11 sm:h-10"
                    />
                  )}
                </div>
              ))}
            </div>

            <ResponsiveDialogFooter className="flex-col-reverse sm:flex-row gap-2 sm:gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedProvider(null)}
                className="w-full sm:flex-1 h-11 sm:h-10"
              >
                Back
              </Button>
              <Button 
                type="submit" 
                disabled={loading} 
                className="w-full sm:flex-1 h-11 sm:h-10"
              >
                {loading ? 'Creating...' : 'Create Integration'}
              </Button>
            </ResponsiveDialogFooter>
          </form>
        )}
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
