
import { Routes, Route, Navigate } from "react-router-dom";
import { PageErrorBoundary } from "@/components/PageErrorBoundary";
import { ProtectedRoute } from "@/components/routing/ProtectedRoute";

// Pages
import ResponsiveIndex from "@/pages/ResponsiveIndex";
import OptimizedJobs from "@/pages/OptimizedJobs";
import OptimizedDashboard from "@/pages/OptimizedDashboard";
import Profile from "@/pages/Profile";
import Auth from "@/pages/Auth";
import Interview from "@/pages/Interview";
import InterviewComplete from "@/pages/InterviewComplete";
import InterviewScheduled from "@/pages/InterviewScheduled";
import LiveInterview from "@/pages/LiveInterview";
import Admin from "@/pages/Admin";
import Recommendations from "@/pages/Recommendations";
import Pricing from "@/pages/Pricing";
import Features from "@/pages/Features";
import Comparison from "@/pages/Comparison";
import Cybersecurity from "@/pages/Cybersecurity";
import AIChat from "@/pages/AIChat";
import Integrations from "@/pages/Integrations";
import CompanyProfile from "@/pages/CompanyProfile";
import EmployerPartnership from "@/pages/EmployerPartnership";
import Guide from "@/pages/Guide";
import InterviewPrep from "@/pages/InterviewPrep";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import About from "@/pages/About";
import SecurityOverview from "@/pages/SecurityOverview";
import IntegrationsOverview from "@/pages/IntegrationsOverview";
import IndustriesHub from "@/pages/IndustriesHub";
import HelpCenter from "@/pages/HelpCenter";
import CaseStudies from "@/pages/CaseStudies";
import SecurityAdmin from "@/pages/SecurityAdmin";
import SIGINTAdmin from "@/pages/SIGINTAdmin";
import SOC2ComplianceAdmin from "@/pages/SOC2ComplianceAdmin";
import ApplyAIGMAdmin from "@/pages/ApplyAIGMAdmin";
import NotFound from "@/pages/NotFound";
import { ATSIntegrationDashboard } from "@/components/ats/ATSIntegrationDashboard";

export function AppRoutes() {

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={
        <PageErrorBoundary>
          <ResponsiveIndex />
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
      <Route path="/features" element={
        <PageErrorBoundary>
          <Features />
        </PageErrorBoundary>
      } />
      <Route path="/comparison" element={
        <PageErrorBoundary>
          <Comparison />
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
      <Route path="/privacy" element={
        <PageErrorBoundary>
          <Privacy />
        </PageErrorBoundary>
      } />
      <Route path="/terms" element={
        <PageErrorBoundary>
          <Terms />
        </PageErrorBoundary>
      } />
      <Route path="/about" element={
        <PageErrorBoundary>
          <About />
        </PageErrorBoundary>
      } />
      <Route path="/security-overview" element={
        <PageErrorBoundary>
          <SecurityOverview />
        </PageErrorBoundary>
      } />
      <Route path="/integrations-overview" element={
        <PageErrorBoundary>
          <IntegrationsOverview />
        </PageErrorBoundary>
      } />
      <Route path="/industries" element={
        <PageErrorBoundary>
          <IndustriesHub />
        </PageErrorBoundary>
      } />
      <Route path="/help" element={
        <PageErrorBoundary>
          <HelpCenter />
        </PageErrorBoundary>
      } />
      <Route path="/case-studies" element={
        <PageErrorBoundary>
          <CaseStudies />
        </PageErrorBoundary>
      } />
      <Route path="/auth" element={
        <PageErrorBoundary>
          <Auth />
        </PageErrorBoundary>
      } />
      {/* Redirect common auth routes to /auth using simple Navigate */}
      <Route path="/login" element={<Navigate to="/auth" replace />} />
      <Route path="/signup" element={<Navigate to="/auth" replace />} />
      <Route path="/admin/auth" element={<Navigate to="/auth?mode=admin" replace />} />

      {/* Protected Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <PageErrorBoundary>
            <OptimizedDashboard />
          </PageErrorBoundary>
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <PageErrorBoundary>
            <Profile />
          </PageErrorBoundary>
        </ProtectedRoute>
      } />
      <Route path="/interview" element={
        <ProtectedRoute>
          <PageErrorBoundary>
            <Interview />
          </PageErrorBoundary>
        </ProtectedRoute>
      } />
      <Route path="/interview/complete" element={
        <ProtectedRoute>
          <PageErrorBoundary>
            <InterviewComplete />
          </PageErrorBoundary>
        </ProtectedRoute>
      } />
      <Route path="/interview/scheduled" element={
        <ProtectedRoute>
          <PageErrorBoundary>
            <InterviewScheduled />
          </PageErrorBoundary>
        </ProtectedRoute>
      } />
      <Route path="/interview/live/:id" element={
        <ProtectedRoute>
          <PageErrorBoundary>
            <LiveInterview />
          </PageErrorBoundary>
        </ProtectedRoute>
      } />
      <Route path="/interview-prep" element={
        <ProtectedRoute>
          <PageErrorBoundary>
            <InterviewPrep />
          </PageErrorBoundary>
        </ProtectedRoute>
      } />
      <Route path="/recommendations" element={
        <ProtectedRoute>
          <PageErrorBoundary>
            <Recommendations />
          </PageErrorBoundary>
        </ProtectedRoute>
      } />
      <Route path="/ai-chat" element={
        <ProtectedRoute>
          <PageErrorBoundary>
            <AIChat />
          </PageErrorBoundary>
        </ProtectedRoute>
      } />
      <Route path="/integrations" element={
        <ProtectedRoute>
          <PageErrorBoundary>
            <Integrations />
          </PageErrorBoundary>
        </ProtectedRoute>
      } />
      <Route path="/company-profile" element={
        <ProtectedRoute>
          <PageErrorBoundary>
            <CompanyProfile />
          </PageErrorBoundary>
        </ProtectedRoute>
      } />
      <Route path="/ats-integrations" element={
        <ProtectedRoute>
          <PageErrorBoundary>
            <ATSIntegrationDashboard />
          </PageErrorBoundary>
        </ProtectedRoute>
      } />

      {/* Admin Routes - Protected with Role Requirements */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={["admin", "hr"]}>
          <PageErrorBoundary>
            <Admin />
          </PageErrorBoundary>
        </ProtectedRoute>
      } />
      <Route path="/security" element={
        <ProtectedRoute allowedRoles={["admin"]}>
          <PageErrorBoundary>
            <SecurityAdmin />
          </PageErrorBoundary>
        </ProtectedRoute>
      } />
      <Route path="/sigint" element={
        <ProtectedRoute allowedRoles={["admin"]}>
          <PageErrorBoundary>
            <SIGINTAdmin />
          </PageErrorBoundary>
        </ProtectedRoute>
      } />
      <Route path="/soc2-compliance" element={
        <ProtectedRoute allowedRoles={["admin"]}>
          <PageErrorBoundary>
            <SOC2ComplianceAdmin />
          </PageErrorBoundary>
        </ProtectedRoute>
      } />
      <Route path="/applyai-gm" element={
        <ProtectedRoute allowedRoles={["admin"]}>
          <PageErrorBoundary>
            <ApplyAIGMAdmin />
          </PageErrorBoundary>
        </ProtectedRoute>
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
