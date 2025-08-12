import { TabsContent } from "@/components/ui/tabs";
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

export default function AdminTabsContent() {
  return (
    <>
      <TabsContent value="users" className="space-y-6">
        <UserManager />
      </TabsContent>

      <TabsContent value="ai-settings" className="space-y-6">
        <AISettingsManager />
      </TabsContent>

      <TabsContent value="ai-access" className="space-y-6">
        <AIAccessManager />
      </TabsContent>

      <TabsContent value="analytics" className="space-y-6">
        <AnalyticsOverview />
      </TabsContent>

      <TabsContent value="jobs" className="space-y-6">
        <JobsManager />
      </TabsContent>

      <TabsContent value="webhooks" className="space-y-6">
        <ZapierWebhooksManager />
      </TabsContent>

      <TabsContent value="interviews" className="space-y-6">
        <InterviewManager />
      </TabsContent>

      <TabsContent value="applications" className="space-y-6">
        <ApplicationsManager />
      </TabsContent>

      <TabsContent value="advanced" className="space-y-6">
        <AdvancedAIControls />
      </TabsContent>

      <TabsContent value="taxonomy" className="space-y-6">
        <CybersecurityTaxonomyManager />
      </TabsContent>

      <TabsContent value="security" className="space-y-6">
        <SecurityTest />
      </TabsContent>

      <TabsContent value="accessibility" className="space-y-6">
        <AccessibilityManager />
      </TabsContent>

      <TabsContent value="cybersecurity" className="space-y-6">
        <CybersecurityJobsHub />
      </TabsContent>
    </>
  );
}