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

interface AdminContentRendererProps {
  activeTab: string;
}

export default function AdminContentRenderer({ activeTab }: AdminContentRendererProps) {
  switch (activeTab) {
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
    case "accessibility":
      return <AccessibilityManager />;
    case "cybersecurity":
      return <CybersecurityJobsHub />;
    default:
      return <AISettingsManager />;
  }
}