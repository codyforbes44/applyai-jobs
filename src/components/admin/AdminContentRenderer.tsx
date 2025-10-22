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
import PageAccessManager from "./PageAccessManager";
import ElevenLabsWebhookManager from "./ElevenLabsWebhookManager";
import { XMLJobFeedManager } from "./XMLJobFeedManager";
import { findSectionItem } from "@/config/adminSections";

interface AdminContentRendererProps {
  activeTab: string;
}

export default function AdminContentRenderer({ activeTab }: AdminContentRendererProps) {
  const sectionItem = findSectionItem(activeTab);
  
  if (!sectionItem) {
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
      case "page-access":
        return <PageAccessManager />;
      case "elevenlabs-webhooks":
        return <ElevenLabsWebhookManager />;
      case "xml-job-feeds":
        return <XMLJobFeedManager />;
      default:
        return <ProductionDashboard />;
    }
  };

  return (
    <div className="space-y-6">
      <AdminContentHeader 
        title={sectionItem.title}
        description={sectionItem.description}
        icon={sectionItem.icon}
      />
      {renderContent()}
    </div>
  );
}