import {
  Settings,
  Key,
  Users,
  BarChart3,
  Briefcase,
  Zap,
  Calendar,
  FileCheck,
  Cog,
  Shield,
  Target,
  Accessibility,
  Lock,
  Brain,
  Building2,
  MessageCircle,
  Activity,
  ShieldCheck,
  Download,
  Database,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface AdminSectionItem {
  id: string;
  title: string;
  icon: LucideIcon;
  description: string;
}

export interface AdminSection {
  title: string;
  icon: LucideIcon;
  items: AdminSectionItem[];
}

export const adminSections: AdminSection[] = [
  {
    title: "Core AI",
    icon: Brain,
    items: [
      {
        id: "ai-settings",
        title: "AI Configuration",
        icon: Settings,
        description: "Configure AI models, providers, and system parameters",
      },
      {
        id: "ai-access",
        title: "API Keys & Access",
        icon: Key,
        description: "Manage AI service credentials and access tokens",
      },
      {
        id: "advanced",
        title: "Advanced Controls",
        icon: Cog,
        description: "Fine-tune AI behavior and advanced system settings",
      },
    ],
  },
  {
    title: "User & Analytics",
    icon: Users,
    items: [
      {
        id: "users",
        title: "User Management",
        icon: Users,
        description: "Manage user accounts, permissions, and access controls",
      },
      {
        id: "analytics",
        title: "Analytics Dashboard",
        icon: BarChart3,
        description: "View platform usage statistics and performance insights",
      },
    ],
  },
  {
    title: "Job Management",
    icon: Building2,
    items: [
      {
        id: "jobs",
        title: "Job Postings",
        icon: Briefcase,
        description: "Manage job postings, requirements, and listings",
      },
      {
        id: "interviews",
        title: "Interview System",
        icon: Calendar,
        description: "Schedule, manage, and review interview sessions",
      },
      {
        id: "secure-interviews",
        title: "Secure Interview Sessions",
        icon: ShieldCheck,
        description: "Monitor MFA-protected interviews with audit logs and metrics",
      },
      {
        id: "applications",
        title: "Applications",
        icon: FileCheck,
        description: "Review and process candidate applications",
      },
    ],
  },
  {
    title: "Specialized Tools",
    icon: Target,
    items: [
      {
        id: "taxonomy",
        title: "Job Taxonomy",
        icon: Target,
        description: "Manage cybersecurity position categories and classifications",
      },
      {
        id: "accessibility",
        title: "Accessibility",
        icon: Accessibility,
        description: "Configure accessibility features and compliance tools",
      },
      {
        id: "cybersecurity",
        title: "Cybersecurity Hub",
        icon: Lock,
        description: "Specialized tools and features for cybersecurity roles",
      },
    ],
  },
  {
    title: "Security & Compliance",
    icon: Shield,
    items: [
      {
        id: "security-monitoring",
        title: "Security Monitoring",
        icon: Shield,
        description: "Real-time security dashboard with threat detection and alerts",
      },
      {
        id: "sigint",
        title: "SIGINT",
        icon: Shield,
        description: "Signals intelligence and security monitoring",
      },
      {
        id: "page-access",
        title: "Page Access Control",
        icon: ShieldCheck,
        description: "Manage role-based access for pages and admin sections",
      },
    ],
  },
  {
    title: "System & Integrations",
    icon: Activity,
    items: [
      {
        id: "production",
        title: "Production Dashboard",
        icon: Activity,
        description: "Platform status, readiness, and production metrics",
      },
      {
        id: "integrations",
        title: "Integrations Manager",
        icon: Zap,
        description: "Manage integrations catalog, ATS connections, and webhooks",
      },
      {
        id: "xml-job-feeds",
        title: "XML Job Feeds",
        icon: Download,
        description: "Import job listings from external XML feeds with field mapping",
      },
      {
        id: "onet-importer",
        title: "O*NET Job Importer",
        icon: Database,
        description: "Import standardized job data from O*NET occupational taxonomy",
      },
      {
        id: "partnership-chat",
        title: "Partnership Chat",
        icon: MessageCircle,
        description: "View and manage partnership team chat conversations",
      },
    ],
  },
];

export const DEFAULT_ADMIN_TAB = "ai-settings";

export function findSectionItem(itemId: string): AdminSectionItem | undefined {
  for (const section of adminSections) {
    const item = section.items.find((i) => i.id === itemId);
    if (item) return item;
  }
  return undefined;
}

export function findSectionByItemId(itemId: string): AdminSection | undefined {
  return adminSections.find((section) =>
    section.items.some((item) => item.id === itemId)
  );
}
