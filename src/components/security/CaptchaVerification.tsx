import { useEffect, useRef, useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

interface CaptchaVerificationProps {
  onVerify: (token: string) => void;
  onError?: (error: string) => void;
}

declare global {
  interface Window {
    turnstile?: {
      render: (element: HTMLElement, options: any) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

export const CaptchaVerification = ({ onVerify, onError }: CaptchaVerificationProps) => {
  const captchaRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    // Load Cloudflare Turnstile script
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    script.async = true;
    script.defer = true;
    
    script.onload = () => {
      setLoaded(true);
    };
    
    script.onerror = () => {
      const errorMsg = 'Failed to load CAPTCHA verification';
      setError(errorMsg);
      onError?.(errorMsg);
    };

    document.head.appendChild(script);

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [onError]);

  useEffect(() => {
    if (loaded && captchaRef.current && window.turnstile) {
      try {
        widgetIdRef.current = window.turnstile.render(captchaRef.current, {
          // Use test sitekey for development - replace with real key in production
          sitekey: '1x00000000000000000000AA',
          callback: (token: string) => {
            setError(null);
            onVerify(token);
          },
          'error-callback': () => {
            const errorMsg = 'CAPTCHA verification failed';
            setError(errorMsg);
            onError?.(errorMsg);
          },
          theme: 'light',
          size: 'normal',
        });
      } catch (err) {
        const errorMsg = 'Failed to initialize CAPTCHA';
        setError(errorMsg);
        onError?.(errorMsg);
      }
    }
  }, [loaded, onVerify, onError]);

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <div ref={captchaRef} className="flex justify-center" />
      {!loaded && (
        <div className="text-sm text-muted-foreground text-center">
          Loading security verification...
        </div>
      )}
    </div>
  );
};
