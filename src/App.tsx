import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Jobs from "./pages/Jobs";
import Apply from "./pages/Apply";
import InterviewScheduled from "./pages/InterviewScheduled";
import Interview from "./pages/Interview";
import Applications from "./pages/Applications";
import Admin from "./pages/Admin";
import InterviewComplete from "./pages/InterviewComplete";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/apply/:jobId" element={<Apply />} />
          <Route path="/interview-scheduled/:jobId" element={<InterviewScheduled />} />
          <Route path="/interview/:jobId" element={<Interview />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/interview-complete" element={<InterviewComplete />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
