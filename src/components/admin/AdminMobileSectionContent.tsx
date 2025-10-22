import { Card, CardContent } from "@/components/ui/card";
import { MobileAISettingsManager } from "./MobileAISettingsManager";
import { MobileAnalyticsOverview } from "./MobileAnalyticsOverview";

interface AdminMobileSectionContentProps {
  activeSection: string;
}

export default function AdminMobileSectionContent({ activeSection }: AdminMobileSectionContentProps) {
  switch (activeSection) {
    case 'ai-settings':
      return <MobileAISettingsManager />;
    
    case 'analytics':
      return <MobileAnalyticsOverview />;
    
    case 'jobs':
      return (
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">
                Jobs management interface optimized for mobile will be displayed here.
              </p>
            </CardContent>
          </Card>
        </div>
      );
    
    case 'zapier':
      return (
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">
                Zapier integration settings optimized for mobile will be displayed here.
              </p>
            </CardContent>
          </Card>
        </div>
      );
    
    case 'onet':
      return (
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">
                O*NET import tools optimized for mobile will be displayed here.
              </p>
            </CardContent>
          </Card>
        </div>
      );
    
    case 'page-access':
      return (
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">
                Page Access Control is best viewed on desktop for full functionality.
              </p>
            </CardContent>
          </Card>
        </div>
      );
    
    case 'elevenlabs-webhooks':
      return (
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">
                ElevenLabs Webhook Integration is best viewed on desktop for full functionality.
              </p>
            </CardContent>
          </Card>
        </div>
      );
    
    case 'xml-job-feeds':
      return (
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">
                XML Job Feed Manager is best viewed on desktop for full functionality.
              </p>
            </CardContent>
          </Card>
        </div>
      );
    
    default:
      return (
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">
                Section content will be displayed here.
              </p>
            </CardContent>
          </Card>
        </div>
      );
  }
}