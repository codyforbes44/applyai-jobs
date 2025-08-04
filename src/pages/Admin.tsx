import Layout from "@/components/Layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AISettingsManager from "@/components/admin/AISettingsManager";
import JobsManager from "@/components/admin/JobsManager";
import ApplicationsManager from "@/components/admin/ApplicationsManager";
import InterviewManager from "@/components/admin/InterviewManager";
import AnalyticsOverview from "@/components/admin/AnalyticsOverview";
import { ZapierWebhooksManager } from "@/components/admin/ZapierWebhooksManager";
import { OnetJobImporter } from "@/components/admin/OnetJobImporter";
import { Settings, Briefcase, Users, MessageSquare, BarChart3, Zap, Database } from "lucide-react";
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
          <TabsList className="grid w-full grid-cols-7 mb-8">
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
            <TabsTrigger value="onet" className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              O*NET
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
            <ZapierWebhooksManager />
          </TabsContent>

          <TabsContent value="onet" className="space-y-6">
            <OnetJobImporter />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default Admin;
