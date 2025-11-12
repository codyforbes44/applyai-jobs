import { type AppRole } from '@/types/common';

export interface PageAccessConfig {
  path: string;
  adminSectionId?: string;
  defaultRoles: AppRole[];
  description: string;
  isPublic?: boolean;
}

/**
 * Default page access configuration
 * Maps all admin pages to their required roles
 */
export const pageAccessConfigs: PageAccessConfig[] = [
  // Admin root
  {
    path: '/admin',
    defaultRoles: ['admin', 'hr'],
    description: 'Admin Dashboard Root',
  },

  // Core AI section
  {
    path: '/admin/ai-settings',
    adminSectionId: 'ai-settings',
    defaultRoles: ['admin'],
    description: 'AI Configuration Settings',
  },
  {
    path: '/admin/ai-access',
    adminSectionId: 'ai-access',
    defaultRoles: ['admin'],
    description: 'API Keys & Access Management',
  },
  {
    path: '/admin/advanced',
    adminSectionId: 'advanced',
    defaultRoles: ['admin'],
    description: 'Advanced AI Controls',
  },

  // User & Analytics section
  {
    path: '/admin/users',
    adminSectionId: 'users',
    defaultRoles: ['admin', 'hr'],
    description: 'User Management',
  },
  {
    path: '/admin/analytics',
    adminSectionId: 'analytics',
    defaultRoles: ['admin', 'hr'],
    description: 'Analytics Dashboard',
  },

  // Job Management section
  {
    path: '/admin/jobs',
    adminSectionId: 'jobs',
    defaultRoles: ['admin', 'hr'],
    description: 'Job Management',
  },
  {
    path: '/admin/interviews',
    adminSectionId: 'interviews',
    defaultRoles: ['admin', 'hr'],
    description: 'Interview System',
  },
  {
    path: '/admin/secure-interviews',
    adminSectionId: 'secure-interviews',
    defaultRoles: ['admin', 'hr'],
    description: 'Secure Interview Sessions',
  },
  {
    path: '/admin/applications',
    adminSectionId: 'applications',
    defaultRoles: ['admin', 'hr'],
    description: 'Applications Management',
  },
  {
    path: '/admin/taxonomy',
    adminSectionId: 'taxonomy',
    defaultRoles: ['admin'],
    description: 'Cybersecurity Taxonomy',
  },

  // Specialized Tools section
  {
    path: '/admin/accessibility',
    adminSectionId: 'accessibility',
    defaultRoles: ['admin', 'hr'],
    description: 'Accessibility Management',
  },
  {
    path: '/admin/cybersecurity',
    adminSectionId: 'cybersecurity',
    defaultRoles: ['admin'],
    description: 'Cybersecurity Hub',
  },
  {
    path: '/admin/zapier',
    adminSectionId: 'zapier',
    defaultRoles: ['admin'],
    description: 'Zapier Webhooks',
  },
  {
    path: '/admin/partnership',
    adminSectionId: 'partnership',
    defaultRoles: ['admin', 'hr'],
    description: 'Partnership Chat',
  },

  // Security & Compliance section
  {
    path: '/admin/security-monitoring',
    adminSectionId: 'security-monitoring',
    defaultRoles: ['admin'],
    description: 'Security Monitoring Dashboard',
  },
  {
    path: '/admin/security',
    adminSectionId: 'security',
    defaultRoles: ['admin'],
    description: 'Security Testing',
  },
  {
    path: '/admin/soc2',
    adminSectionId: 'soc2',
    defaultRoles: ['admin'],
    description: 'SOC2 Compliance',
  },
  {
    path: '/admin/page-access',
    adminSectionId: 'page-access',
    defaultRoles: ['admin'],
    description: 'Page Access Control',
  },

  // System & Integrations section
  {
    path: '/admin/sigint',
    adminSectionId: 'sigint',
    defaultRoles: ['admin'],
    description: 'SIGINT Management',
  },
  {
    path: '/admin/production',
    adminSectionId: 'production',
    defaultRoles: ['admin'],
    description: 'Production Dashboard',
  },
  {
    path: '/admin/integrations',
    adminSectionId: 'integrations',
    defaultRoles: ['admin', 'hr'],
    description: 'Integrations Manager',
  },
  {
    path: '/admin/xml-job-feeds',
    adminSectionId: 'xml-job-feeds',
    defaultRoles: ['admin', 'hr'],
    description: 'XML Job Feeds',
  },
  {
    path: '/admin/onet-importer',
    adminSectionId: 'onet-importer',
    defaultRoles: ['admin', 'hr'],
    description: 'O*NET Job Importer',
  },
  {
    path: '/admin/partnership-chat',
    adminSectionId: 'partnership-chat',
    defaultRoles: ['admin', 'hr'],
    description: 'Partnership Chat',
  },
  {
    path: '/admin/elevenlabs-webhooks',
    adminSectionId: 'elevenlabs-webhooks',
    defaultRoles: ['admin'],
    description: 'ElevenLabs Webhook Integration',
  },
];

/**
 * Get page config by path
 */
export function getPageConfig(path: string): PageAccessConfig | undefined {
  return pageAccessConfigs.find((config) => config.path === path);
}

/**
 * Get page config by admin section ID
 */
export function getPageConfigBySection(sectionId: string): PageAccessConfig | undefined {
  return pageAccessConfigs.find((config) => config.adminSectionId === sectionId);
}

/**
 * Get all available roles for dropdown
 */
export const availableRoles: { value: AppRole; label: string }[] = [
  { value: 'admin', label: 'Admin' },
  { value: 'hr', label: 'HR Manager' },
  { value: 'employer', label: 'Employer' },
  { value: 'jobseeker', label: 'Job Seeker' },
];
