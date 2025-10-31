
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
import { CookieConsentBanner } from "@/components/legal/CookieConsentBanner";
import { AppRoutes } from "./routes/AppRoutes";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes
    },
  },
});

function App() {
  useEffect(() => {
    initializeAnalytics();
  }, []);

  useEffect(() => {
    trackPageView();
  }, []);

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
