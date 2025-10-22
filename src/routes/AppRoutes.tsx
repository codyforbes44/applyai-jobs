
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { PageErrorBoundary } from "@/components/PageErrorBoundary";

// Pages
import ResponsiveIndex from "@/pages/ResponsiveIndex";
import OptimizedJobs from "@/pages/OptimizedJobs";
import OptimizedDashboard from "@/pages/OptimizedDashboard";
import Profile from "@/pages/Profile";
import Auth from "@/pages/Auth";
import AdminAuth from "@/pages/AdminAuth";
import Interview from "@/pages/Interview";
import InterviewComplete from "@/pages/InterviewComplete";
import InterviewScheduled from "@/pages/InterviewScheduled";
import LiveInterview from "@/pages/LiveInterview";
import Admin from "@/pages/Admin";
import Recommendations from "@/pages/Recommendations";
import Pricing from "@/pages/Pricing";
import Cybersecurity from "@/pages/Cybersecurity";
import AIChat from "@/pages/AIChat";
import Integrations from "@/pages/Integrations";
import CompanyProfile from "@/pages/CompanyProfile";
import EmployerPartnership from "@/pages/EmployerPartnership";
import Guide from "@/pages/Guide";
import InterviewPrep from "@/pages/InterviewPrep";
import SecurityAdmin from "@/pages/SecurityAdmin";
import SIGINTAdmin from "@/pages/SIGINTAdmin";
import SOC2ComplianceAdmin from "@/pages/SOC2ComplianceAdmin";
import ApplyAIGMAdmin from "@/pages/ApplyAIGMAdmin";
import NotFound from "@/pages/NotFound";
import { ATSIntegrationDashboard } from "@/components/ats/ATSIntegrationDashboard";

export function AppRoutes() {
  const { isAuthenticated } = useAuth();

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
      {/* Redirect common auth routes to /auth using simple Navigate */}
      <Route path="/login" element={<Navigate to="/auth" replace />} />
      <Route path="/signup" element={<Navigate to="/auth" replace />} />
      <Route path="/admin/auth" element={
        <PageErrorBoundary>
          <AdminAuth />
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

      {/* Admin Routes - Protected */}
      <Route path="/admin" element={
        <PageErrorBoundary>
          <Admin />
        </PageErrorBoundary>
      } />
      <Route path="/security" element={
        <PageErrorBoundary>
          <SecurityAdmin />
        </PageErrorBoundary>
      } />
      <Route path="/sigint" element={
        <PageErrorBoundary>
          <SIGINTAdmin />
        </PageErrorBoundary>
      } />
      <Route path="/soc2-compliance" element={
        <PageErrorBoundary>
          <SOC2ComplianceAdmin />
        </PageErrorBoundary>
      } />
      <Route path="/applyai-gm" element={
        <PageErrorBoundary>
          <ApplyAIGMAdmin />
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
