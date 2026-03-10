import { useEffect, useRef, useState, useCallback } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw, Loader2 } from 'lucide-react';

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

const TURNSTILE_SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
// Cloudflare Turnstile test keys - always passes in development
const TURNSTILE_SITEKEY = '1x00000000000000000000AA';
const LOAD_TIMEOUT_MS = 15000;

export const CaptchaVerification = ({ onVerify, onError }: CaptchaVerificationProps) => {
  const captchaRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'retrying'>('loading');
  const [error, setError] = useState<string | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const scriptRef = useRef<HTMLScriptElement | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const mountedRef = useRef(true);

  // Store callbacks in refs to avoid re-render cascades
  const onVerifyRef = useRef(onVerify);
  const onErrorRef = useRef(onError);
  onVerifyRef.current = onVerify;
  onErrorRef.current = onError;

  const clearWidget = useCallback(() => {
    if (widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.remove(widgetIdRef.current);
      } catch (e) {
        // Ignore removal errors
      }
      widgetIdRef.current = null;
    }
  }, []);

  const renderWidget = useCallback(() => {
    if (!captchaRef.current || !window.turnstile || !mountedRef.current) return;

    // Clear any existing widget first
    clearWidget();

    try {
      widgetIdRef.current = window.turnstile.render(captchaRef.current, {
        sitekey: TURNSTILE_SITEKEY,
        callback: (token: string) => {
          if (mountedRef.current) {
            setError(null);
            onVerifyRef.current(token);
          }
        },
        'error-callback': () => {
          if (mountedRef.current) {
            const errorMsg = 'CAPTCHA verification failed. Please try again.';
            setError(errorMsg);
            setStatus('error');
            onErrorRef.current?.(errorMsg);
          }
        },
        'expired-callback': () => {
          if (mountedRef.current) {
            setError('Verification expired. Please try again.');
            setStatus('error');
          }
        },
        theme: 'light',
        size: 'normal',
      });
      setStatus('ready');
    } catch (err) {
      if (mountedRef.current) {
        const errorMsg = 'Failed to initialize verification';
        setError(errorMsg);
        setStatus('error');
        onErrorRef.current?.(errorMsg);
      }
    }
  }, [clearWidget]);

  const loadScript = useCallback(() => {
    // Check if turnstile is already available
    if (window.turnstile) {
      renderWidget();
      return;
    }

    // Check for existing script
    const existingScript = document.querySelector(
      `script[src="${TURNSTILE_SCRIPT_URL}"]`
    ) as HTMLScriptElement | null;

    if (existingScript) {
      if (window.turnstile) {
        renderWidget();
      } else {
        existingScript.addEventListener('load', () => {
          if (mountedRef.current) renderWidget();
        });
        existingScript.addEventListener('error', () => {
          if (mountedRef.current) {
            setError('Failed to load security verification. Please check your internet connection or try disabling ad blockers.');
            setStatus('error');
          }
        });
      }
      return;
    }

    // Create and load new script
    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    scriptRef.current = script;

    script.onload = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (mountedRef.current) {
        renderWidget();
      }
    };

    script.onerror = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (mountedRef.current) {
        const errorMsg = 'Failed to load security verification. This may be blocked by an ad blocker or privacy extension.';
        setError(errorMsg);
        setStatus('error');
        onErrorRef.current?.(errorMsg);
      }
    };

    // Set a timeout in case the script hangs
    timeoutRef.current = setTimeout(() => {
      if (mountedRef.current) {
        setError('Security verification is taking too long. Please try again.');
        setStatus('error');
      }
    }, LOAD_TIMEOUT_MS);

    document.head.appendChild(script);
  }, [renderWidget]);

  const handleRetry = useCallback(() => {
    setError(null);
    setStatus('retrying');
    
    // Small delay before retrying
    setTimeout(() => {
      if (mountedRef.current) {
        setStatus('loading');
        loadScript();
      }
    }, 500);
  }, [loadScript]);

  useEffect(() => {
    mountedRef.current = true;
    loadScript();

    return () => {
      mountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      clearWidget();
    };
  }, [loadScript, clearWidget]);

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex flex-col gap-2">
            <span>{error}</span>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleRetry}
              disabled={status === 'retrying'}
              className="w-fit min-h-[44px]"
            >
              {status === 'retrying' ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-2" />
              )}
              Try Again
            </Button>
          </AlertDescription>
        </Alert>
      )}
      <div ref={captchaRef} className="flex justify-center" />
      {(status === 'loading' || status === 'retrying') && (
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading security verification...</span>
        </div>
      )}
    </div>
  );
};
