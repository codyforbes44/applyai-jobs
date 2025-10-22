
import { Routes, Route, Navigate } from "react-router-dom";
import { PageErrorBoundary } from "@/components/PageErrorBoundary";
import { ProtectedRoute } from "@/components/routing/ProtectedRoute";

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
import Features from "@/pages/Features";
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
