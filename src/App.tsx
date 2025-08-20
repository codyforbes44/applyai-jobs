
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AnonymousUserProvider } from "./components/AnonymousUserProvider";
import ScrollToTop from "./components/ScrollToTop";
import { lazy, Suspense } from "react";

// Critical routes - loaded immediately
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";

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
const Cybersecurity = lazy(() => import("./pages/Cybersecurity"));
const SIGINT = lazy(() => import("./pages/SIGINT"));
const Guide = lazy(() => import("./pages/Guide"));
const Security = lazy(() => import("./pages/Security"));
const Pricing = lazy(() => import("./pages/Pricing"));

const queryClient = new QueryClient();

// Loading component for lazy routes - optimized for FCP
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary" role="status" aria-label="Loading">
      <span className="sr-only">Loading...</span>
    </div>
  </div>
);

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <AnonymousUserProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/jobs" element={<Jobs />} />
                  <Route path="/interview/:jobId" element={<Interview />} />
                  <Route path="/interview-scheduled/:jobId" element={<InterviewScheduled />} />
                  <Route path="/live-interview/:jobId" element={<LiveInterview />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/recommendations" element={<Recommendations />} />
                  <Route path="/interview-prep" element={<InterviewPrep />} />
                  <Route path="/integrations" element={<Integrations />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/employer-partnership" element={<EmployerPartnership />} />
                  <Route path="/company-profile" element={<CompanyProfile />} />
                  <Route path="/applyai-gm" element={<ApplyAIGM />} />
                  <Route path="/ai-chat" element={<AIChat />} />
                  <Route path="/accessibility" element={<AccessibilityManager />} />
                  <Route path="/cybersecurity" element={<Cybersecurity />} />
                  <Route path="/interview-complete" element={<InterviewComplete />} />
                  <Route path="/sigint" element={<SIGINT />} />
                  <Route path="/guide" element={<Guide />} />
                  <Route path="/security" element={<Security />} />
                  <Route path="/pricing" element={<Pricing />} />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </AnonymousUserProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
