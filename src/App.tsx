
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { useEffect } from "react";
import { trackPageView, initializeAnalytics } from "@/utils/analytics";
import { AnonymousUserProvider } from "./components/AnonymousUserProvider";
import ScrollToTop from "./components/ScrollToTop";
import { GlobalErrorBoundary } from "./components/common/GlobalErrorBoundary";
import { NetworkStatus } from "./components/common/NetworkStatus";
import { UpdatePrompt } from "./components/common/UpdatePrompt";
import { InstallPromptBanner } from "./components/pwa/InstallPromptBanner";
import { NotificationPermissionPrompt } from "./components/notifications/NotificationPermissionPrompt";
import { CookieConsentBanner } from "@/components/legal/CookieConsentBanner";
import { AppRoutes } from "./routes/AppRoutes";
import { useBotDetection } from "@/hooks/useBotDetection";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ShieldAlert } from "lucide-react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes
    },
  },
});

function App() {
  const { isBot, blocked, loading: botCheckLoading } = useBotDetection();

  useEffect(() => {
    initializeAnalytics();
  }, []);

  useEffect(() => {
    trackPageView();
  }, []);

  if (botCheckLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (blocked) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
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

  return (
    <GlobalErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <TooltipProvider>
            <BrowserRouter>
              <AnonymousUserProvider>
                <ScrollToTop />
                <NetworkStatus />
                <UpdatePrompt />
                <InstallPromptBanner />
                <NotificationPermissionPrompt />
                <CookieConsentBanner />
                <AppRoutes />
                <Toaster />
                <Sonner />
              </AnonymousUserProvider>
            </BrowserRouter>
          </TooltipProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </GlobalErrorBoundary>
  );
}

export default App;
