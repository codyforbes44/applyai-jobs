import { Component, ReactNode } from "react";
import { logger } from "@/utils/logger";

interface ErrorBoundaryProps { 
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: any) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorType?: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // Detect specific error types
    const isContextError = error.message?.includes('useContext') || 
                          error.message?.includes('useLocation') || 
                          error.message?.includes('Router component');
    
    return { 
      hasError: true, 
      error,
      errorType: isContextError ? 'context' : 'general' 
    };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    // Log error with structured logging
    logger.error("Application Error Boundary caught error", {
      component: "ErrorBoundary",
      error: {
        name: error?.name,
        message: error?.message,
        stack: error?.stack,
      },
      errorInfo: {
        componentStack: errorInfo?.componentStack,
      },
      errorType: this.state.errorType,
      url: window.location.href,
      userAgent: navigator.userAgent,
    });

    // Call custom error handler if provided
    this.props.onError?.(error, errorInfo);

    // For context errors, try to recover automatically
    if (this.state.errorType === 'context') {
      setTimeout(() => {
        this.setState({ hasError: false, errorType: undefined });
      }, 1000);
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4 pb-safe">
          <div className="w-full max-w-[95vw] sm:max-w-md bg-card border border-border rounded-lg p-4 sm:p-6 text-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-4 bg-destructive/10 rounded-full flex items-center justify-center">
              <svg className="w-7 h-7 sm:w-8 sm:h-8 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 19c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            
            <h2 className="text-lg sm:text-xl font-semibold text-foreground mb-2">
              Something went wrong
            </h2>
            
            <p className="text-sm sm:text-base text-muted-foreground mb-4">
              {this.state.errorType === 'context' 
                ? 'Context error detected. Attempting to recover...' 
                : 'We\'ve encountered an unexpected error. Please try refreshing the page.'}
            </p>
            
            <button
              onClick={() => window.location.reload()}
              className="w-full sm:w-auto bg-primary text-primary-foreground px-6 py-3 sm:px-4 sm:py-2 rounded-md hover:bg-primary/90 transition-colors min-h-[44px]"
            >
              Refresh Page
            </button>
            
            {false && this.state.error && (
              <details className="mt-4 text-left">
                <summary className="cursor-pointer text-sm text-muted-foreground min-h-[44px] flex items-center">
                  Show error details
                </summary>
                <pre className="mt-2 text-xs bg-muted p-2 rounded overflow-auto max-h-32">
                  {this.state.error.stack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Higher-order component for wrapping specific components
export const withErrorBoundary = (Component: React.ComponentType<any>, fallback?: ReactNode) => {
  return (props: any) => (
    <ErrorBoundary fallback={fallback}>
      <Component {...props} />
    </ErrorBoundary>
  );
};