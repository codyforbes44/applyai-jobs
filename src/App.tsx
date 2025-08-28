
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { PageErrorBoundary } from "@/components/PageErrorBoundary";
import GlobalErrorBoundary from "@/components/common/GlobalErrorBoundary";
import NetworkStatus from "@/components/common/NetworkStatus";
import UpdatePrompt from "@/components/common/UpdatePrompt";
import ScrollToTop from "./components/ScrollToTop";
import { lazy, Suspense } from "react";

// Critical routes - loaded immediately
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import { EnhancedApplicationProvider } from '@/context/EnhancedApplicationContext';
import { AnonymousUserProvider } from './components/AnonymousUserProvider';

// Lazy load non-critical routes to reduce initial bundle size
const Jobs = lazy(() => import("./pages/Jobs"));
const LiveInterview = lazy(() => import("./pages/LiveInterview"));
const InterviewScheduled = lazy(() => import("./pages/InterviewScheduled"));
const Interview = lazy(() => import("./pages/Interview"));
const Auth = lazy(() => import("./pages/Auth"));
const Profile = lazy(() => import("./pages/Profile"));
const Recommendations = lazy(() => import("./pages/Recommendations"));
const InterviewPrep = lazy(() => import("./pages/InterviewPrep"));
const Integrations = lazy(() => import("./pages/Integrations"));
const Admin = lazy(() => import("./pages/Admin"));
const InterviewComplete = lazy(() => import("./pages/InterviewComplete"));
const EmployerPartnership = lazy(() => import("./pages/EmployerPartnership"));
const CompanyProfile = lazy(() => import("./pages/CompanyProfile"));
const ApplyAIGM = lazy(() => import("./pages/ApplyAIGM"));
const AIChat = lazy(() => import("./pages/AIChat"));
const AccessibilityManager = lazy(() => import("./components/accessibility/AccessibilityManager"));
const SIGINT = lazy(() => import("./pages/SIGINT"));
const Guide = lazy(() => import("./pages/Guide"));
const Security = lazy(() => import("./pages/Security"));
const Pricing = lazy(() => import("./pages/Pricing"));

// Optimized query client with performance settings
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
      retry: (failureCount, error: any) => {
        if (error?.status === 404) return false;
        return failureCount < 2;
      },
    },
  },
});

// Performance-optimized loading component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary" role="status" aria-label="Loading">
      <span className="sr-only">Loading...</span>
    </div>
  </div>
);

const App = () => (
  <GlobalErrorBoundary showDetails={process.env.NODE_ENV === 'development'}>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <NetworkStatus />
            <UpdatePrompt />
          <EnhancedApplicationProvider>
            <AnonymousUserProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={
                    <PageErrorBoundary pageName="Home">
                      <Index />
                    </PageErrorBoundary>
                  } />
                  <Route path="/dashboard" element={
                    <PageErrorBoundary pageName="Dashboard">
                      <Dashboard />
                    </PageErrorBoundary>
                  } />
                  <Route path="/jobs" element={
                    <PageErrorBoundary pageName="Jobs">
                      <Jobs />
                    </PageErrorBoundary>
                  } />
                  <Route path="/interview/:jobId" element={
                    <PageErrorBoundary pageName="Interview">
                      <Interview />
                    </PageErrorBoundary>
                  } />
                  <Route path="/interview-scheduled/:jobId" element={
                    <PageErrorBoundary pageName="Interview Scheduled">
                      <InterviewScheduled />
                    </PageErrorBoundary>
                  } />
                  <Route path="/live-interview/:jobId" element={
                    <PageErrorBoundary pageName="Live Interview">
                      <LiveInterview />
                    </PageErrorBoundary>
                  } />
                  <Route path="/auth" element={
                    <PageErrorBoundary pageName="Authentication">
                      <Auth />
                    </PageErrorBoundary>
                  } />
                  <Route path="/profile" element={
                    <PageErrorBoundary pageName="Profile">
                      <Profile />
                    </PageErrorBoundary>
                  } />
                  <Route path="/recommendations" element={
                    <PageErrorBoundary pageName="Recommendations">
                      <Recommendations />
                    </PageErrorBoundary>
                  } />
                  <Route path="/interview-prep" element={
                    <PageErrorBoundary pageName="Interview Prep">
                      <InterviewPrep />
                    </PageErrorBoundary>
                  } />
                  <Route path="/integrations" element={
                    <PageErrorBoundary pageName="Integrations">
                      <Integrations />
                    </PageErrorBoundary>
                  } />
                  <Route path="/admin" element={
                    <PageErrorBoundary pageName="Admin">
                      <Admin />
                    </PageErrorBoundary>
                  } />
                  <Route path="/employer-partnership" element={
                    <PageErrorBoundary pageName="Employer Partnership">
                      <EmployerPartnership />
                    </PageErrorBoundary>
                  } />
                  <Route path="/company-profile" element={
                    <PageErrorBoundary pageName="Company Profile">
                      <CompanyProfile />
                    </PageErrorBoundary>
                  } />
                  <Route path="/applyai-gm" element={
                    <PageErrorBoundary pageName="AI Apply GM">
                      <ApplyAIGM />
                    </PageErrorBoundary>
                  } />
                  <Route path="/ai-chat" element={
                    <PageErrorBoundary pageName="AI Chat">
                      <AIChat />
                    </PageErrorBoundary>
                  } />
                  <Route path="/accessibility" element={
                    <PageErrorBoundary pageName="Accessibility">
                      <AccessibilityManager />
                    </PageErrorBoundary>
                  } />
                  <Route path="/interview-complete" element={
                    <PageErrorBoundary pageName="Interview Complete">
                      <InterviewComplete />
                    </PageErrorBoundary>
                  } />
                  <Route path="/sigint" element={
                    <PageErrorBoundary pageName="SIGINT">
                      <SIGINT />
                    </PageErrorBoundary>
                  } />
                  <Route path="/guide" element={
                    <PageErrorBoundary pageName="Guide">
                      <Guide />
                    </PageErrorBoundary>
                  } />
                  <Route path="/security" element={
                    <PageErrorBoundary pageName="Security">
                      <Security />
                    </PageErrorBoundary>
                  } />
                  <Route path="/pricing" element={
                    <PageErrorBoundary pageName="Pricing">
                      <Pricing />
                    </PageErrorBoundary>
                  } />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
            </AnonymousUserProvider>
          </EnhancedApplicationProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </ErrorBoundary>
  </GlobalErrorBoundary>
);

export default App;
