import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Shield, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface SecurityAcknowledgmentStepProps {
  applicationId: string;
  onComplete: () => void;
}

export default function SecurityAcknowledgmentStep({
  applicationId,
  onComplete
}: SecurityAcknowledgmentStepProps) {
  const [checks, setChecks] = useState({
    compensation: false,
    locationId: false,
    backgroundCheck: false,
    kba: false
  });
  const [kbaResponse, setKbaResponse] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const allChecked = Object.values(checks).every(Boolean) && kbaResponse.trim().length > 0;

  const handleCheckChange = (key: keyof typeof checks, checked: boolean) => {
    setChecks(prev => ({ ...prev, [key]: checked }));
  };

  const handleSubmit = async () => {
    if (!allChecked) {
      toast.error('Please complete all security acknowledgments');
      return;
    }

    try {
      setSubmitting(true);

      // Submit compensation agreement
      await supabase.functions.invoke('interview-completion-security', {
        body: {
          applicationId,
          checkType: 'compensation_agreement',
          response: 'yes'
        }
      });

      // Submit location/ID verification
      await supabase.functions.invoke('interview-completion-security', {
        body: {
          applicationId,
          checkType: 'location_verification',
          response: 'yes'
        }
      });

      // Submit background check consent
      await supabase.functions.invoke('interview-completion-security', {
        body: {
          applicationId,
          checkType: 'background_consent',
          response: 'yes'
        }
      });

      // Submit KBA with encryption
      await supabase.functions.invoke('interview-completion-security', {
        body: {
          applicationId,
          checkType: 'kba',
          response: kbaResponse,
          encrypt: true
        }
      });

      toast.success('Security protocols completed');
      onComplete();
    } catch (error: any) {
      console.error('Error submitting security checks:', error);
      toast.error(error.message || 'Failed to complete security checks');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          To ensure the safety and authenticity of all applicants, we require completion of these security protocols.
        </AlertDescription>
      </Alert>

      <div className="space-y-4">
        <div className="flex items-start space-x-3 p-4 border rounded-lg">
          <Checkbox
            id="compensation"
            checked={checks.compensation}
            onCheckedChange={(checked) => handleCheckChange('compensation', checked as boolean)}
          />
          <Label htmlFor="compensation" className="cursor-pointer flex-1">
            <div className="font-medium mb-1">Compensation & Timing Agreement</div>
            <p className="text-sm text-muted-foreground">
              I acknowledge the compensation and benefits as listed in the job posting and understand the position requires availability within 30 days.
            </p>
          </Label>
        </div>

        <div className="flex items-start space-x-3 p-4 border rounded-lg">
          <Checkbox
            id="locationId"
            checked={checks.locationId}
            onCheckedChange={(checked) => handleCheckChange('locationId', checked as boolean)}
          />
          <Label htmlFor="locationId" className="cursor-pointer flex-1">
            <div className="font-medium mb-1">Location & ID Verification</div>
            <p className="text-sm text-muted-foreground">
              I confirm I am local to the position and can provide valid identification (Real ID, passport, veteran ID, tribal ID, or enhanced ID) for in-person interviews.
            </p>
          </Label>
        </div>

        <div className="flex items-start space-x-3 p-4 border rounded-lg">
          <Checkbox
            id="backgroundCheck"
            checked={checks.backgroundCheck}
            onCheckedChange={(checked) => handleCheckChange('backgroundCheck', checked as boolean)}
          />
          <Label htmlFor="backgroundCheck" className="cursor-pointer flex-1">
            <div className="font-medium mb-1">Background Check Consent</div>
            <p className="text-sm text-muted-foreground">
              I consent to a background check including ID verification, education verification, and consultation of state and national records.
            </p>
          </Label>
        </div>

        <div className="space-y-3 p-4 border rounded-lg">
          <div className="flex items-start space-x-3">
            <Checkbox
              id="kba"
              checked={checks.kba}
              onCheckedChange={(checked) => handleCheckChange('kba', checked as boolean)}
            />
            <Label htmlFor="kba" className="cursor-pointer flex-1">
              <div className="font-medium mb-1">Knowledge-Based Authentication</div>
              <p className="text-sm text-muted-foreground mb-3">
                Please share an artistic experience from your teenage years (movie, book, show, play, or entertainment). This will be used to verify your identity in future interviews.
              </p>
            </Label>
          </div>
          
          <Textarea
            value={kbaResponse}
            onChange={(e) => setKbaResponse(e.target.value)}
            placeholder="Describe a memorable artistic or entertainment experience from your teenage years..."
            rows={4}
            disabled={!checks.kba}
          />
          
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-xs">
              This information will be encrypted and stored securely. It will not appear in your transcript.
            </AlertDescription>
          </Alert>
        </div>
      </div>

      <Button
        onClick={handleSubmit}
        disabled={!allChecked || submitting}
        className="w-full"
      >
        {submitting ? (
          <>Submitting...</>
        ) : (
          <>
            <CheckCircle2 className="mr-2 h-4 w-4" />
            Complete Security Protocols
          </>
        )}
      </Button>
    </div>
  );
}
