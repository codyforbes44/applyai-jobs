import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import ScrollToTop from "./components/ScrollToTop";
import Index from "./pages/Index";
import Jobs from "./pages/Jobs";
import LiveInterview from "./pages/LiveInterview";
import InterviewScheduled from "./pages/InterviewScheduled";
import Interview from "./pages/Interview";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import Recommendations from "./pages/Recommendations";
import InterviewPrep from "./pages/InterviewPrep";
import Integrations from "./pages/Integrations";
import Admin from "./pages/Admin";
import InterviewComplete from "./pages/InterviewComplete";
import EmployerPartnership from "./pages/EmployerPartnership";
import CompanyProfile from "./pages/CompanyProfile";
import ApplyAIGM from "./pages/ApplyAIGM";
import AIChat from "./pages/AIChat";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <ErrorBoundary>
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
            <Route path="/interview-complete" element={<InterviewComplete />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ErrorBoundary>
      </BrowserRouter>
    </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
