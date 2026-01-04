/**
 * Centralized route configuration
 * Single source of truth for all application routes
 */

import React, { lazy } from 'react';
import type { AppRole } from '@/types/common';

// Lazy load pages for better code splitting
const ResponsiveIndex = lazy(() => import('@/pages/ResponsiveIndex'));
const OptimizedJobs = lazy(() => import('@/pages/OptimizedJobs'));
const OptimizedDashboard = lazy(() => import('@/pages/OptimizedDashboard'));
const Profile = lazy(() => import('@/pages/Profile'));
const Auth = lazy(() => import('@/pages/Auth'));
const Interview = lazy(() => import('@/pages/Interview'));
const InterviewComplete = lazy(() => import('@/pages/InterviewComplete'));
const InterviewScheduled = lazy(() => import('@/pages/InterviewScheduled'));
const LiveInterview = lazy(() => import('@/pages/LiveInterview'));
const Admin = lazy(() => import('@/pages/Admin'));
const Recommendations = lazy(() => import('@/pages/Recommendations'));
const Pricing = lazy(() => import('@/pages/Pricing'));
const Features = lazy(() => import('@/pages/Features'));
const Cybersecurity = lazy(() => import('@/pages/Cybersecurity'));
const Integrations = lazy(() => import('@/pages/Integrations'));
const CompanyProfile = lazy(() => import('@/pages/CompanyProfile'));
const EmployerPartnership = lazy(() => import('@/pages/EmployerPartnership'));
const EmployerInterview = lazy(() => import('@/pages/EmployerInterview'));
const Guide = lazy(() => import('@/pages/Guide'));
const InterviewPrep = lazy(() => import('@/pages/InterviewPrep'));
const Privacy = lazy(() => import('@/pages/Privacy'));
const Terms = lazy(() => import('@/pages/Terms'));
const About = lazy(() => import('@/pages/About'));
const SecurityOverview = lazy(() => import('@/pages/SecurityOverview'));
// const Comparison = lazy(() => import('@/pages/Comparison'));
const IntegrationsOverview = lazy(() => import('@/pages/IntegrationsOverview'));
const IndustriesHub = lazy(() => import('@/pages/IndustriesHub'));
const HelpCenter = lazy(() => import('@/pages/HelpCenter'));
const CaseStudies = lazy(() => import('@/pages/CaseStudies'));
const SecurityAdmin = lazy(() => import('@/pages/SecurityAdmin'));
const SIGINTAdmin = lazy(() => import('@/pages/SIGINTAdmin'));
const SOC2ComplianceAdmin = lazy(() => import('@/pages/SOC2ComplianceAdmin'));
const NotFound = lazy(() => import('@/pages/NotFound'));
const ConversationHistoryPage = lazy(() => import('@/pages/ConversationHistoryPage'));
const Accessibility = lazy(() => import('@/pages/Accessibility'));
// ATSIntegrationDashboard is a named export, wrap it for lazy loading
const ATSIntegrationDashboard = lazy(() => 
  import('@/components/ats/ATSIntegrationDashboard').then(module => ({
    default: module.ATSIntegrationDashboard
  }))
);
const ATSPartnerRedirect = lazy(() => import('@/pages/ATSPartnerRedirect'));

export interface RouteConfig {
  path: string;
  component: React.LazyExoticComponent<React.ComponentType<any>>;
  roles?: AppRole[];
}

// Public routes - no authentication required
export const publicRoutes: RouteConfig[] = [
  { path: '/', component: ResponsiveIndex },
  { path: '/jobs', component: OptimizedJobs },
  { path: '/pricing', component: Pricing },
  { path: '/features', component: Features },
  // { path: '/comparison', component: Comparison },
  // Cybersecurity hub removed - redirected to /jobs
  { path: '/employer-partnership', component: EmployerPartnership },
  { path: '/guide', component: Guide },
  { path: '/privacy', component: Privacy },
  { path: '/terms', component: Terms },
  { path: '/about', component: About },
  { path: '/security-overview', component: SecurityOverview },
  { path: '/integrations-overview', component: IntegrationsOverview },
  { path: '/industries', component: IndustriesHub },
  { path: '/help', component: HelpCenter },
  { path: '/case-studies', component: CaseStudies },
  { path: '/auth', component: Auth },
  { path: '/interview', component: Interview },
];

// Protected routes - authentication required
export const protectedRoutes: RouteConfig[] = [
  { path: '/dashboard', component: OptimizedDashboard },
  { path: '/profile', component: Profile },
  { path: '/interview/complete', component: InterviewComplete },
  { path: '/interview/scheduled', component: InterviewScheduled },
  { path: '/interview/live/:id', component: LiveInterview },
  { path: '/interview-prep', component: InterviewPrep },
  { path: '/recommendations', component: Recommendations },
  { path: '/integrations', component: Integrations },
  { path: '/company-profile', component: CompanyProfile },
  { path: '/ats-integrations', component: ATSIntegrationDashboard },
  { path: '/ats-partner-redirect', component: ATSPartnerRedirect },
  { path: '/conversation-history', component: ConversationHistoryPage },
  { path: '/accessibility', component: Accessibility },
  { path: '/employer-interview', component: EmployerInterview, roles: ['employer', 'hr', 'admin'] },
];

// Admin routes - role-based access
export const adminRoutes: RouteConfig[] = [
  { path: '/admin', component: Admin, roles: ['admin', 'hr'] },
  { path: '/security', component: SecurityAdmin, roles: ['admin'] },
  { path: '/sigint', component: SIGINTAdmin, roles: ['admin'] },
  { path: '/soc2-compliance', component: SOC2ComplianceAdmin, roles: ['admin'] },
];

// Redirects - old paths to new paths
export const redirects: { from: string; to: string }[] = [
  { from: '/login', to: '/auth' },
  { from: '/signup', to: '/auth' },
  { from: '/admin/auth', to: '/auth?mode=admin' },
  { from: '/cybersecurity', to: '/jobs' }, // Cybersecurity hub deprecated - use general jobs
];
