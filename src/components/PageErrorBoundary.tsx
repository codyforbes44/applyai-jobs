import { Component, ReactNode } from "react";
import { Link } from "react-router-dom";
import { logger } from "@/utils/logger";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";

interface PageErrorBoundaryProps {
  children: ReactNode;
  pageName?: string;
}

interface PageErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorId?: string;
}

export class PageErrorBoundary extends Component<PageErrorBoundaryProps, PageErrorBoundaryState> {
  constructor(props: PageErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): PageErrorBoundaryState {
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return { hasError: true, error, errorId };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    const errorId = this.state.errorId;
    
    logger.error("Page Error Boundary caught error", {
      component: "PageErrorBoundary",
      errorId,
      page: this.props.pageName || 'Unknown',
      error: {
        name: error?.name,
        message: error?.message,
        stack: error?.stack,
      },
      errorInfo: {
        componentStack: errorInfo?.componentStack,
      },
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
    });
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorId: undefined });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4 pb-safe">
          <Card className="w-full max-w-[95vw] sm:max-w-md">
            <CardHeader className="text-center p-4 sm:p-6">
              <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-4 bg-destructive/10 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-7 h-7 sm:w-8 sm:h-8 text-destructive" />
              </div>
              <CardTitle className="text-lg sm:text-xl">Page Error</CardTitle>
            </CardHeader>
            
            <CardContent className="text-center space-y-4 p-4 sm:p-6 pt-0 sm:pt-0">
              <p className="text-sm sm:text-base text-muted-foreground">
                We encountered an error while loading this page. Please try one of the options below.
              </p>
              
              {this.state.errorId && (
                <p className="text-xs text-muted-foreground font-mono bg-muted p-2 rounded break-all">
                  Error ID: {this.state.errorId}
                </p>
              )}
              
              <div className="flex flex-col sm:flex-row gap-3">
                <Button 
                  onClick={this.handleRetry}
                  variant="default"
                  className="flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto"
                >
                  <RefreshCw className="w-4 h-4" />
                  Try Again
                </Button>
                
                <Button 
                  asChild
                  variant="outline"
                  className="flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto"
                >
                  <Link to="/">
                    <Home className="w-4 h-4" />
                    Go Home
                  </Link>
                </Button>
              </div>
              
              {false && this.state.error && (
                <details className="text-left">
                  <summary className="cursor-pointer text-sm text-muted-foreground min-h-[44px] flex items-center">
                    Show error details
                  </summary>
                  <pre className="mt-2 text-xs bg-muted p-2 rounded overflow-auto max-h-32">
                    {this.state.error.stack}
                  </pre>
                </details>
              )}
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}