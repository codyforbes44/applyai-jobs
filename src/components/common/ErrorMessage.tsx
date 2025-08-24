import { memo } from 'react';
import { AlertCircle, RefreshCw, XCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ErrorMessageProps {
  title?: string;
  message: string;
  variant?: 'error' | 'warning' | 'info';
  className?: string;
  onRetry?: () => void;
  retryText?: string;
  onDismiss?: () => void;
  showIcon?: boolean;
}

const variantConfig = {
  error: {
    icon: XCircle,
    alertVariant: 'destructive' as const,
    iconClass: 'text-destructive'
  },
  warning: {
    icon: AlertCircle,
    alertVariant: 'default' as const,
    iconClass: 'text-warning'
  },
  info: {
    icon: AlertCircle,
    alertVariant: 'default' as const,
    iconClass: 'text-info'
  }
};

const ErrorMessage = memo(({
  title,
  message,
  variant = 'error',
  className,
  onRetry,
  retryText = 'Try Again',
  onDismiss,
  showIcon = true
}: ErrorMessageProps) => {
  const config = variantConfig[variant];
  const Icon = config.icon;

  return (
    <Alert variant={config.alertVariant} className={cn('my-4', className)}>
      {showIcon && <Icon className={cn('h-4 w-4', config.iconClass)} />}
      {title && <AlertTitle>{title}</AlertTitle>}
      <AlertDescription className="flex items-center justify-between">
        <span>{message}</span>
        <div className="flex gap-2 ml-4">
          {onRetry && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-3 w-3" />
              {retryText}
            </Button>
          )}
          {onDismiss && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onDismiss}
              className="h-auto p-1"
            >
              ✕
            </Button>
          )}
        </div>
      </AlertDescription>
    </Alert>
  );
});

ErrorMessage.displayName = 'ErrorMessage';

export { ErrorMessage };