import AISettingsManager from "./AISettingsManager";
import JobsManager from "./JobsManager";
import AnalyticsOverview from "./AnalyticsOverview";
import { ZapierWebhooksManager } from "./ZapierWebhooksManager";
import AdvancedAIControls from "./AdvancedAIControls";
import ApplicationsManager from "./ApplicationsManager";
import UserManager from "./UserManager";
import InterviewManager from "./InterviewManager";
import { AIAccessManager } from "./AIAccessManager";
import { SecurityTest } from "./SecurityTest";
import CybersecurityTaxonomyManager from "./CybersecurityTaxonomyManager";
import AccessibilityManager from "../accessibility/AccessibilityManager";
import CybersecurityJobsHub from "../cybersecurity/CybersecurityJobsHub";
import AdminContentHeader from "./AdminContentHeader";
import SIGINTManager from "./SIGINTManager";
import PartnershipChatManager from "./PartnershipChatManager";
import { ProductionDashboard } from "./ProductionDashboard";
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
  MessageCircle,
  Activity
} from "lucide-react";

const sectionConfig = {
  "production": {
    title: "Production Dashboard",
    description: "Platform status, readiness, and production metrics",
    icon: Activity
  },
  "users": {
    title: "User Management",
    description: "Manage user accounts, permissions, and access controls",
    icon: Users
  },
  "ai-settings": {
    title: "AI Configuration",
    description: "Configure AI models, providers, and system parameters",
    icon: Settings
  },
  "ai-access": {
    title: "API Keys & Access",
    description: "Manage AI service credentials and access tokens",
    icon: Key
  },
  "analytics": {
    title: "Analytics Dashboard",
    description: "View platform usage statistics and performance insights",
    icon: BarChart3
  },
  "jobs": {
    title: "Job Management",
    description: "Manage job postings, requirements, and listings",
    icon: Briefcase
  },
  "webhooks": {
    title: "Webhooks & APIs",
    description: "Configure external integrations and webhook endpoints",
    icon: Zap
  },
  "interviews": {
    title: "Interview System",
    description: "Schedule, manage, and review interview sessions",
    icon: Calendar
  },
  "applications": {
    title: "Application Management",
    description: "Review and process candidate applications",
    icon: FileCheck
  },
  "advanced": {
    title: "Advanced AI Controls",
    description: "Fine-tune AI behavior and advanced system settings",
    icon: Cog
  },
  "taxonomy": {
    title: "Job Taxonomy",
    description: "Manage cybersecurity position categories and classifications",
    icon: Target
  },
  "security": {
    title: "Security Testing",
    description: "Run security scans and vulnerability assessments",
    icon: Shield
  },
  "sigint": {
    title: "SIGINT",
    description: "Signals collection and analysis",
    icon: Shield
  },
  "accessibility": {
    title: "Accessibility Management",
    description: "Configure accessibility features and compliance tools",
    icon: Accessibility
  },
  "cybersecurity": {
    title: "Cybersecurity Hub",
    description: "Specialized tools and features for cybersecurity roles",
    icon: Lock
  },
  "partnership-chat": {
    title: "Partnership Chat Responses",
    description: "View and manage partnership team chat conversations",
    icon: MessageCircle
  }
};

interface AdminContentRendererProps {
  activeTab: string;
}

export default function AdminContentRenderer({ activeTab }: AdminContentRendererProps) {
  const config = sectionConfig[activeTab as keyof typeof sectionConfig];
  
  if (!config) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Section not found</p>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case "production":
        return <ProductionDashboard />;
      case "users":
        return <UserManager />;
      case "ai-settings":
        return <AISettingsManager />;
      case "ai-access":
        return <AIAccessManager />;
      case "analytics":
        return <AnalyticsOverview />;
      case "jobs":
        return <JobsManager />;
      case "webhooks":
        return <ZapierWebhooksManager />;
      case "interviews":
        return <InterviewManager />;
      case "applications":
        return <ApplicationsManager />;
      case "advanced":
        return <AdvancedAIControls />;
      case "taxonomy":
        return <CybersecurityTaxonomyManager />;
      case "security":
        return <SecurityTest />;
      case "sigint":
        return <SIGINTManager />;
      case "accessibility":
        return <AccessibilityManager />;
      case "cybersecurity":
        return <CybersecurityJobsHub />;
      case "partnership-chat":
        return <PartnershipChatManager />;
      default:
        return <ProductionDashboard />;
    }
  };

  return (
    <div className="space-y-6">
      <AdminContentHeader 
        title={config.title}
        description={config.description}
        icon={config.icon}
      />
      {renderContent()}
    </div>
  );
}