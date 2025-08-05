import Layout from "@/components/Layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import AISettingsManager from "@/components/admin/AISettingsManager";
import JobsManager from "@/components/admin/JobsManager";
import AnalyticsOverview from "@/components/admin/AnalyticsOverview";

import { ZapierWebhooksManager } from "@/components/admin/ZapierWebhooksManager";
import { OnetJobImporter } from "@/components/admin/OnetJobImporter";
import { Settings, Briefcase, Zap, Database, BarChart3 } from "lucide-react";
import { CardDescription } from "@/components/ui/card";

const Admin = () => {
  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <Badge variant="outline" className="mb-4 px-3 py-1">
            <Settings className="h-4 w-4 mr-2" />
            Administrative Dashboard
          </Badge>
          <h1 className="text-4xl font-bold text-foreground mb-4">AI Recruit Admin</h1>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Manage your AI-powered recruitment platform with advanced analytics, settings, and integrations
          </p>
        </div>

        <Tabs defaultValue="ai-settings" className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-8 bg-accent/30">
            <TabsTrigger value="ai-settings" className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Settings className="h-4 w-4" />
              AI Settings
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="jobs" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Jobs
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

          <TabsContent value="ai-settings" className="space-y-6">
            <AISettingsManager />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <AnalyticsOverview />
          </TabsContent>

          <TabsContent value="jobs" className="space-y-6">
            <JobsManager />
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
