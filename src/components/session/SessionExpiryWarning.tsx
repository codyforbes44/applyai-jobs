import { useEffect, useState } from 'react';
import { useSessionManagement } from '@/hooks/useSessionManagement';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Clock, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface SessionExpiryWarningProps {
  className?: string;
}

export const SessionExpiryWarning = ({ className }: SessionExpiryWarningProps) => {
  const { user } = useAuth();
  const { 
    warningShown, 
    getFormattedRemainingTime,
    getRemainingTime,
    updateActivity 
  } = useSessionManagement({
    warningThresholdMinutes: 5
  });

  const [dismissed, setDismissed] = useState(false);
  const [remainingTime, setRemainingTime] = useState<string | null>(null);

  // Update remaining time display
  useEffect(() => {
    if (!warningShown) {
      setDismissed(false);
      return;
    }

    const updateTime = () => {
      setRemainingTime(getFormattedRemainingTime());
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, [warningShown, getFormattedRemainingTime]);

  // Don't show if not logged in, warning not shown, or dismissed
  if (!user || !warningShown || dismissed) {
    return null;
  }

  const remaining = getRemainingTime();
  if (remaining === null || remaining <= 0) {
    return null;
  }

  const handleStayLoggedIn = () => {
    updateActivity();
    setDismissed(true);
  };

  return (
    <div className={`fixed bottom-4 right-4 z-50 max-w-sm ${className}`}>
      <Alert className="bg-warning/10 border-warning">
        <Clock className="h-4 w-4 text-warning" />
        <AlertTitle className="flex items-center justify-between">
          <span>Session Expiring</span>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-6 w-6 p-0"
            onClick={() => setDismissed(true)}
          >
            <X className="h-4 w-4" />
          </Button>
        </AlertTitle>
        <AlertDescription className="mt-2">
          <p className="text-sm mb-3">
            Your session will expire in <strong>{remainingTime}</strong>. 
            Continue using the app to stay logged in.
          </p>
          <Button 
            size="sm" 
            variant="outline"
            onClick={handleStayLoggedIn}
          >
            Stay Logged In
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  );
};
