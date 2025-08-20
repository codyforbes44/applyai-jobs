import { Component, ReactNode } from "react";

interface ErrorBoundaryProps { children: ReactNode }
interface ErrorBoundaryState { hasError: boolean; errorType?: string }

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error) {
    // Detect specific error types
    const isContextError = error.message?.includes('useContext') || 
                          error.message?.includes('useLocation') || 
                          error.message?.includes('Router component');
    
    return { 
      hasError: true, 
      errorType: isContextError ? 'context' : 'general' 
    };
  }

  componentDidCatch(error: any, errorInfo: any) {
    // eslint-disable-next-line no-console
    console.error("App error boundary:", error, errorInfo);
    console.error("Error name:", error?.name);
    console.error("Error message:", error?.message);
    console.error("Error stack:", error?.stack);
    console.error("Component stack:", errorInfo?.componentStack);

    // For context errors during development, try to recover automatically
    if (process.env.NODE_ENV === 'development' && this.state.errorType === 'context') {
      setTimeout(() => {
        this.setState({ hasError: false, errorType: undefined });
      }, 1000);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
            <p className="text-muted-foreground mb-4">
              {this.state.errorType === 'context' 
                ? 'Context error detected. Attempting to recover...' 
                : 'Please refresh the page or try again later.'}
            </p>
            <button 
              onClick={() => window.location.reload()} 
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
