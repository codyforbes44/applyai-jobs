
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { useEffect } from "react";
import { trackPageView, initializeAnalytics } from "@/utils/analytics";
import { useAuth } from "@/hooks/useAuth";

// Pages
import Index from "./pages/Index";
import OptimizedIndex from "./pages/OptimizedIndex";
import Jobs from "./pages/Jobs";
import OptimizedJobs from "./pages/OptimizedJobs";
import Profile from "./pages/Profile";
import Auth from "./pages/Auth";
import Interview from "./pages/Interview";
import InterviewComplete from "./pages/InterviewComplete";
import InterviewScheduled from "./pages/InterviewScheduled";
import LiveInterview from "./pages/LiveInterview";
import Dashboard from "./pages/Dashboard";
import OptimizedDashboard from "./pages/OptimizedDashboard";
import Admin from "./pages/Admin";
import Recommendations from "./pages/Recommendations";
import Pricing from "./pages/Pricing";
import Cybersecurity from "./pages/Cybersecurity";
import AIChat from "./pages/AIChat";
import Integrations from "./pages/Integrations";
import CompanyProfile from "./pages/CompanyProfile";
import EmployerPartnership from "./pages/EmployerPartnership";
import Guide from "./pages/Guide";
import InterviewPrep from "./pages/InterviewPrep";
import Security from "./pages/Security";
import SIGINT from "./pages/SIGINT";
import ApplyAIGM from "./pages/ApplyAIGM";
import NotFound from "./pages/NotFound";
import { ATSIntegrationDashboard } from "./components/ats/ATSIntegrationDashboard";

import { AnonymousUserProvider } from "./components/AnonymousUserProvider";
import { EnhancedApplicationContext } from "./context/EnhancedApplicationContext";
import ScrollToTop from "./components/ScrollToTop";
import { PageErrorBoundary } from "./components/PageErrorBoundary";
import { GlobalErrorBoundary } from "./components/common/GlobalErrorBoundary";
import { NetworkStatus } from "./components/common/NetworkStatus";
import { UpdatePrompt } from "./components/common/UpdatePrompt";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes
    },
  },
});

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    initializeAnalytics();
  }, []);

  useEffect(() => {
    trackPageView();
  }, [location.pathname]);

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={
        <PageErrorBoundary>
          <OptimizedIndex />
        </PageErrorBoundary>
      } />
      <Route path="/jobs" element={
        <PageErrorBoundary>
          <OptimizedJobs />
        </PageErrorBoundary>
      } />
      <Route path="/pricing" element={
        <PageErrorBoundary>
          <Pricing />
        </PageErrorBoundary>
      } />
      <Route path="/cybersecurity" element={
        <PageErrorBoundary>
          <Cybersecurity />
        </PageErrorBoundary>
      } />
      <Route path="/employer-partnership" element={
        <PageErrorBoundary>
          <EmployerPartnership />
        </PageErrorBoundary>
      } />
      <Route path="/guide" element={
        <PageErrorBoundary>
          <Guide />
        </PageErrorBoundary>
      } />
      <Route path="/auth" element={
        <PageErrorBoundary>
          <Auth />
        </PageErrorBoundary>
      } />

      {/* Protected Routes */}
      <Route path="/dashboard" element={
        isAuthenticated ? (
          <PageErrorBoundary>
            <OptimizedDashboard />
          </PageErrorBoundary>
        ) : (
          <Navigate to="/auth" replace />
        )
      } />
      <Route path="/profile" element={
        isAuthenticated ? (
          <PageErrorBoundary>
            <Profile />
          </PageErrorBoundary>
        ) : (
          <Navigate to="/auth" replace />
        )
      } />
      <Route path="/interview" element={
        <PageErrorBoundary>
          <Interview />
        </PageErrorBoundary>
      } />
      <Route path="/interview/complete" element={
        <PageErrorBoundary>
          <InterviewComplete />
        </PageErrorBoundary>
      } />
      <Route path="/interview/scheduled" element={
        <PageErrorBoundary>
          <InterviewScheduled />
        </PageErrorBoundary>
      } />
      <Route path="/interview/live/:id" element={
        <PageErrorBoundary>
          <LiveInterview />
        </PageErrorBoundary>
      } />
      <Route path="/interview-prep" element={
        isAuthenticated ? (
          <PageErrorBoundary>
            <InterviewPrep />
          </PageErrorBoundary>
        ) : (
          <Navigate to="/auth" replace />
        )
      } />
      <Route path="/recommendations" element={
        isAuthenticated ? (
          <PageErrorBoundary>
            <Recommendations />
          </PageErrorBoundary>
        ) : (
          <Navigate to="/auth" replace />
        )
      } />
      <Route path="/ai-chat" element={
        <PageErrorBoundary>
          <AIChat />
        </PageErrorBoundary>
      } />
      <Route path="/integrations" element={
        isAuthenticated ? (
          <PageErrorBoundary>
            <Integrations />
          </PageErrorBoundary>
        ) : (
          <Navigate to="/auth" replace />
        )
      } />
      <Route path="/company-profile" element={
        isAuthenticated ? (
          <PageErrorBoundary>
            <CompanyProfile />
          </PageErrorBoundary>
        ) : (
          <Navigate to="/auth" replace />
        )
      } />
      <Route path="/ats-integrations" element={
        isAuthenticated ? (
          <PageErrorBoundary>
            <ATSIntegrationDashboard />
          </PageErrorBoundary>
        ) : (
          <Navigate to="/auth" replace />
        )
      } />

      {/* Admin Routes */}
      <Route path="/admin" element={
        <PageErrorBoundary>
          <Admin />
        </PageErrorBoundary>
      } />
      <Route path="/security" element={
        <PageErrorBoundary>
          <Security />
        </PageErrorBoundary>
      } />
      <Route path="/sigint" element={
        <PageErrorBoundary>
          <SIGINT />
        </PageErrorBoundary>
      } />
      <Route path="/applyai-gm" element={
        <PageErrorBoundary>
          <ApplyAIGM />
        </PageErrorBoundary>
      } />

      {/* 404 Route */}
      <Route path="*" element={
        <PageErrorBoundary>
          <NotFound />
        </PageErrorBoundary>
      } />
    </Routes>
  );
}

function App() {
  return (
    <GlobalErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <TooltipProvider>
            <BrowserRouter>
              <AnonymousUserProvider>
                <EnhancedApplicationContext>
                  <ScrollToTop />
                  <NetworkStatus />
                  <UpdatePrompt />
                  <AppRoutes />
                  <Toaster />
                  <Sonner />
                </EnhancedApplicationContext>
              </AnonymousUserProvider>
            </BrowserRouter>
          </TooltipProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </GlobalErrorBoundary>
  );
}

export default App;
