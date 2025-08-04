import Layout from "@/components/Layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AISettingsManager from "@/components/admin/AISettingsManager";
import JobsManager from "@/components/admin/JobsManager";
import ApplicationsManager from "@/components/admin/ApplicationsManager";
import InterviewManager from "@/components/admin/InterviewManager";
import AnalyticsOverview from "@/components/admin/AnalyticsOverview";
import { ZapierWebhooksManager } from "@/components/admin/ZapierWebhooksManager";
import { Settings, Briefcase, Users, MessageSquare, BarChart3, Zap } from "lucide-react";
import { CardDescription } from "@/components/ui/card";

const Admin = () => {
  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Comprehensive recruitment management with AI-powered capabilities
          </p>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-6 mb-8">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="ai-settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              AI Settings
            </TabsTrigger>
            <TabsTrigger value="jobs" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Jobs
            </TabsTrigger>
            <TabsTrigger value="applications" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Applications
            </TabsTrigger>
            <TabsTrigger value="interviews" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Interviews
            </TabsTrigger>
            <TabsTrigger value="zapier" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Zapier
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <AnalyticsOverview />
          </TabsContent>

          <TabsContent value="ai-settings" className="space-y-6">
            <AISettingsManager />
          </TabsContent>

          <TabsContent value="jobs" className="space-y-6">
            <JobsManager />
          </TabsContent>

          <TabsContent value="applications" className="space-y-6">
            <ApplicationsManager />
          </TabsContent>

          <TabsContent value="interviews" className="space-y-6">
            <InterviewManager />
          </TabsContent>

          <TabsContent value="zapier" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Zapier Integration
                </CardTitle>
                <CardDescription>
                  Zapier webhooks will be available after the database migration is completed.
                  This will allow you to automate workflows by connecting recruitment events to your favorite apps.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Once the migration is approved and executed, you'll be able to:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>Set up webhooks for interview completion notifications</li>
                  <li>Trigger automations when applications are received</li>
                  <li>Send follow-up communications via your favorite tools</li>
                  <li>Integrate with CRM systems and other business tools</li>
                  <li>Automate candidate status updates across platforms</li>
                </ul>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default Admin;