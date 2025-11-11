import AISettingsManager from "./AISettingsManager";
import JobsManager from "./JobsManager";
import AnalyticsOverview from "./AnalyticsOverview";
import AdvancedAIControls from "./AdvancedAIControls";
import ApplicationsManager from "./ApplicationsManager";
import UserManager from "./UserManager";
import InterviewManager from "./InterviewManager";
import SecureInterviewSessionsManager from "./SecureInterviewSessionsManager";
import { AIAccessManager } from "./AIAccessManager";
import CybersecurityTaxonomyManager from "./CybersecurityTaxonomyManager";
import AccessibilityManager from "../accessibility/AccessibilityManager";
import CybersecurityJobsHub from "../cybersecurity/CybersecurityJobsHub";
import AdminContentHeader from "./AdminContentHeader";
import SIGINTManager from "./SIGINTManager";
import PartnershipChatManager from "./PartnershipChatManager";
import { ProductionDashboard } from "./ProductionDashboard";
import PageAccessManager from "./PageAccessManager";
import { SecurityMonitoringDashboard } from "./SecurityMonitoringDashboard";
import { XMLJobFeedManager } from "./XMLJobFeedManager";
import { IntegrationsManager } from "./IntegrationsManager";
import { OnetJobImporter } from "./OnetJobImporter";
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
      case "integrations":
        return <IntegrationsManager />;
      case "interviews":
        return <InterviewManager />;
      case "secure-interviews":
        return <SecureInterviewSessionsManager />;
      case "applications":
        return <ApplicationsManager />;
      case "advanced":
        return <AdvancedAIControls />;
      case "taxonomy":
        return <CybersecurityTaxonomyManager />;
      case "security-monitoring":
        return <SecurityMonitoringDashboard />;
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
      case "xml-job-feeds":
        return <XMLJobFeedManager />;
      case "onet-importer":
        return <OnetJobImporter />;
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