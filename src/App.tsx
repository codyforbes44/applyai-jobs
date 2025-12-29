
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { useEffect, useRef } from "react";
import { trackPageView, initializeAnalytics } from "@/utils/analytics";
import { AnonymousUserProvider } from "./components/AnonymousUserProvider";
import ScrollToTop from "./components/ScrollToTop";
import { GlobalErrorBoundary } from "./components/common/GlobalErrorBoundary";
import { NetworkStatus } from "./components/common/NetworkStatus";
import { UpdatePrompt } from "./components/common/UpdatePrompt";
import { CookieConsentBanner } from "@/components/legal/CookieConsentBanner";
import { AppRoutes } from "./routes/AppRoutes";
import { useBotDetection } from "@/hooks/useBotDetection";
import { useHardRefresh } from "@/hooks/useHardRefresh";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ShieldAlert } from "lucide-react";
import { AuthProvider } from "@/contexts/AuthContext";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes
    },
  },
});

/**
 * Non-blocking bot detection overlay.
 * Runs in background and only shows if bot is detected after initial render.
 */
function BotBlockedOverlay() {
  const { blocked } = useBotDetection();
  
  if (!blocked) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <Alert variant="destructive" className="max-w-md">
        <ShieldAlert className="h-5 w-5" />
        <AlertDescription className="mt-2">
          <h3 className="font-semibold mb-2">Access Blocked</h3>
          <p className="text-sm">
            Automated access has been detected and blocked to protect our platform. 
            If you believe this is an error, please contact support.
          </p>
        </AlertDescription>
      </Alert>
    </div>
  );
}

function App() {
  // Enable automatic hard refresh on page reload
  useHardRefresh();

  const analyticsInitialized = useRef(false);

  useEffect(() => {
    if (!analyticsInitialized.current) {
      initializeAnalytics();
      trackPageView();
      analyticsInitialized.current = true;
    }
  }, []);

  // No blocking loading state - render immediately
  return (
    <GlobalErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <TooltipProvider>
            <BrowserRouter>
              <AuthProvider>
                <AnonymousUserProvider>
                  <ScrollToTop />
                  <NetworkStatus />
                  <UpdatePrompt />
                  <CookieConsentBanner />
                  <AppRoutes />
                  <Toaster />
                  <Sonner />
                  {/* Bot detection runs in background, shows overlay only if blocked */}
                  <BotBlockedOverlay />
                </AnonymousUserProvider>
              </AuthProvider>
            </BrowserRouter>
          </TooltipProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </GlobalErrorBoundary>
  );
}

export default App;
