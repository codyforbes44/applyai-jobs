import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Smartphone, AlertTriangle } from 'lucide-react';

interface DeviceTrustPromptProps {
  deviceName: string;
  onTrust: () => void;
  onDeny: () => void;
  loading?: boolean;
}

/**
 * Prompt to trust a new device for enhanced security
 */
export function DeviceTrustPrompt({ deviceName, onTrust, onDeny, loading }: DeviceTrustPromptProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-full bg-primary/10">
              <Smartphone className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="flex items-center justify-center gap-2">
            <Shield className="h-5 w-5" />
            New Device Detected
          </CardTitle>
          <CardDescription>
            We noticed you're signing in from a new device
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <p className="font-medium mb-1">Device Information</p>
              <p className="text-sm">{deviceName}</p>
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              To enhance your account security, we track the devices you use to sign in. 
              This helps us detect unauthorized access attempts.
            </p>
            <p className="text-sm text-muted-foreground">
              Do you want to trust this device? If you trust this device, you won't be 
              asked again when signing in from here.
            </p>
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onDeny}
              disabled={loading}
            >
              Don't Trust
            </Button>
            <Button
              className="flex-1"
              onClick={onTrust}
              disabled={loading}
            >
              {loading ? "Trusting..." : "Trust This Device"}
            </Button>
          </div>

          <p className="text-xs text-center text-muted-foreground">
            You can manage trusted devices in your account settings
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
