import { useState } from "react";
import Layout from "@/components/Layout";
import { useIsMobile } from "@/hooks/use-mobile";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import AISettingsManager from "@/components/admin/AISettingsManager";
import JobsManager from "@/components/admin/JobsManager";
import AnalyticsOverview from "@/components/admin/AnalyticsOverview";
import { ZapierWebhooksManager } from "@/components/admin/ZapierWebhooksManager";
import AdvancedAIControls from "@/components/admin/AdvancedAIControls"; // AI tools component
import { AdvancedWebhookAnalytics } from "@/components/admin/AdvancedWebhookAnalytics";
import { OnetJobImporter } from "@/components/admin/OnetJobImporter";
import { MobileAdminDashboard } from "@/components/admin/MobileAdminDashboard";
import { MobileAdminSection } from "@/components/admin/MobileAdminSection";
import { MobileAISettingsManager } from "@/components/admin/MobileAISettingsManager";
import { MobileAnalyticsOverview } from "@/components/admin/MobileAnalyticsOverview";
import ApplicationsManager from "@/components/admin/ApplicationsManager";
import UserManager from "@/components/admin/UserManager";
import InterviewManager from "@/components/admin/InterviewManager";
import { AIAccessManager } from "@/components/admin/AIAccessManager";
import { SecurityTest } from "@/components/admin/SecurityTest";
import { Settings, Briefcase, Zap, Database, BarChart3, Brain, Webhook, Cog, Users, FileCheck, Key, Calendar, Shield } from "lucide-react";
import { CardDescription } from "@/components/ui/card";

const Admin = () => {
  const isMobile = useIsMobile();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const handleSelectTab = (tab: string) => {
    setActiveSection(tab);
  };

  const handleBack = () => {
    setActiveSection(null);
  };

  const getSectionTitle = (section: string) => {
    const titles: { [key: string]: string } = {
      'ai-settings': 'AI Settings',
      'analytics': 'Analytics',
      'jobs': 'Jobs Manager',
      'zapier': 'Zapier Integration',
      'onet': 'O*NET Import'
    };
    return titles[section] || section;
  };

  const renderMobileSection = () => {
    if (!activeSection) {
      return <MobileAdminDashboard onSelectTab={handleSelectTab} />;
    }

    return (
      <MobileAdminSection title={getSectionTitle(activeSection)} onBack={handleBack}>
        {activeSection === 'ai-settings' && <MobileAISettingsManager />}
        {activeSection === 'analytics' && <MobileAnalyticsOverview />}
        {activeSection === 'jobs' && (
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Jobs management interface optimized for mobile will be displayed here.</p>
              </CardContent>
            </Card>
          </div>
        )}
        {activeSection === 'zapier' && (
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">Zapier integration settings optimized for mobile will be displayed here.</p>
              </CardContent>
            </Card>
          </div>
        )}
        {activeSection === 'onet' && (
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">O*NET import tools optimized for mobile will be displayed here.</p>
              </CardContent>
            </Card>
          </div>
        )}
      </MobileAdminSection>
    );
  };

  if (isMobile) {
    return <Layout>{renderMobileSection()}</Layout>;
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <Badge variant="outline" className="mb-4 px-3 py-1">
            <Settings className="h-4 w-4 mr-2" />
            Administrative Dashboard
          </Badge>
          <h1 className="text-4xl font-bold text-foreground mb-4">Apply AI Admin</h1>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Manage your AI-powered recruitment platform with advanced analytics, settings, and integrations
          </p>
        </div>

        <Tabs defaultValue="ai-settings" className="w-full">
          <TabsList className="grid w-full grid-cols-4 lg:grid-cols-10 mb-8 bg-accent/30">
            <TabsTrigger value="ai-settings" className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">AI Settings</span>
            </TabsTrigger>
            <TabsTrigger value="ai-access" className="flex items-center gap-2">
              <Key className="h-4 w-4" />
              <span className="hidden sm:inline">AI Access</span>
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Users</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Analytics</span>
            </TabsTrigger>
            <TabsTrigger value="jobs" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              <span className="hidden sm:inline">Jobs</span>
            </TabsTrigger>
            <TabsTrigger value="webhooks" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">Webhooks</span>
            </TabsTrigger>
            <TabsTrigger value="interviews" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">Interviews</span>
            </TabsTrigger>
            <TabsTrigger value="applications" className="flex items-center gap-2">
              <FileCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Applications</span>
            </TabsTrigger>
            <TabsTrigger value="advanced" className="flex items-center gap-2">
              <Cog className="h-4 w-4" />
              <span className="hidden sm:inline">Advanced</span>
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">Security</span>
            </TabsTrigger>
          </TabsList>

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

          <TabsContent value="security" className="space-y-6">
            <SecurityTest />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default Admin;
