import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Settings, Briefcase, Zap, Database, BarChart3, ChevronRight } from "lucide-react";

interface MobileAdminDashboardProps {
  onSelectTab: (tab: string) => void;
}

export const MobileAdminDashboard = ({ onSelectTab }: MobileAdminDashboardProps) => {
  const adminSections = [
    {
      id: 'ai-settings',
      title: 'AI Settings',
      description: 'Configure AI models and interview parameters',
      icon: Settings,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      id: 'analytics',
      title: 'Analytics',
      description: 'View performance metrics and insights',
      icon: BarChart3,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      id: 'jobs',
      title: 'Jobs Manager',
      description: 'Manage job postings and requirements',
      icon: Briefcase,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      id: 'zapier',
      title: 'Zapier Integration',
      description: 'Configure webhooks and automation',
      icon: Zap,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      id: 'onet',
      title: 'O*NET Import',
      description: 'Import job data from O*NET database',
      icon: Database,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50'
    }
  ];

  return (
    <div className="px-4 py-6 space-y-6">
      {/* Mobile Header */}
      <div>
        <Badge variant="outline" className="mb-3 px-3 py-1 text-xs">
          <Settings className="h-3 w-3 mr-1" />
          Admin Dashboard
        </Badge>
        <h1 className="text-2xl font-bold text-foreground mb-2">AI Recruit Admin</h1>
        <p className="text-sm text-muted-foreground">
          Manage your recruitment platform
        </p>
      </div>

      {/* Admin Sections */}
      <div className="space-y-3">
        {adminSections.map((section) => (
          <Card key={section.id} className="border-0 shadow-sm hover:shadow-md transition-all duration-200 active:scale-[0.98]">
            <CardContent className="p-0">
              <Button
                variant="ghost"
                onClick={() => onSelectTab(section.id)}
                className="w-full h-auto p-4 justify-start hover:bg-transparent"
              >
                <div className="flex items-center gap-4 w-full">
                  <div className={`w-10 h-10 rounded-lg ${section.bgColor} flex items-center justify-center flex-shrink-0`}>
                    <section.icon className={`h-5 w-5 ${section.color}`} />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <h3 className="font-semibold text-sm mb-1">{section.title}</h3>
                    <p className="text-xs text-muted-foreground leading-tight">{section.description}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                </div>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Stats */}
      <Card className="bg-gradient-to-r from-primary/5 to-secondary/5">
        <CardContent className="p-4">
          <h3 className="font-semibold text-sm mb-3">Quick Overview</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-lg font-bold text-primary">24</div>
              <div className="text-xs text-muted-foreground">Active Jobs</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-primary">156</div>
              <div className="text-xs text-muted-foreground">Interviews</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};