import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { ResponsiveCard, ResponsiveButton } from "@/components/ui/responsive-components";
import { ResponsiveNavigation, TouchFriendly } from "@/components/ui/mobile-components";
import { Badge } from "@/components/ui/badge";
import { 
  Settings, 
  Key, 
  Users, 
  BarChart3, 
  Briefcase, 
  Zap, 
  Calendar, 
  FileCheck, 
  Cog, 
  Shield 
} from "lucide-react";

interface ResponsiveAdminHeaderProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export default function ResponsiveAdminHeader({ activeTab, onTabChange }: ResponsiveAdminHeaderProps) {
  const tabs = [
    { id: 'ai-settings', label: 'AI Settings', icon: Settings },
    { id: 'ai-access', label: 'AI Access', icon: Key },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'jobs', label: 'Jobs', icon: Briefcase },
    { id: 'webhooks', label: 'Webhooks', icon: Zap },
    { id: 'interviews', label: 'Interviews', icon: Calendar },
    { id: 'applications', label: 'Applications', icon: FileCheck },
    { id: 'advanced', label: 'Advanced', icon: Cog },
    { id: 'security', label: 'Security', icon: Shield }
  ];

  const DesktopNavigation = () => (
    <ResponsiveContainer maxWidth="xl" padding="lg">
      <ResponsiveStack
        direction={{ xs: 'col' }}
        gap="lg"
      >
        {/* Header */}
        <ResponsiveStack
          direction={{ xs: 'col', sm: 'row' }}
          gap="md"
          align="center"
          justify="between"
        >
          <ResponsiveStack
            direction={{ xs: 'col' }}
            gap="sm"
          >
            <Badge variant="outline" className="self-start px-3 py-1">
              <Settings className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
              Administrative Dashboard
            </Badge>
            <ResponsiveText
              as="h1"
              size={{ xs: '3xl', sm: '4xl' }}
              weight="bold"
              className="text-foreground"
            >
              Apply AI Admin
            </ResponsiveText>
            <ResponsiveText
              size={{ xs: 'lg', sm: 'xl' }}
              className="text-muted-foreground max-w-2xl"
            >
              Manage your AI-powered recruitment platform with advanced analytics, settings, and integrations
            </ResponsiveText>
          </ResponsiveStack>
        </ResponsiveStack>

        {/* Desktop Tabs */}
        <div className="hidden lg:block">
          <div className="flex flex-wrap gap-2 bg-accent/30 p-2 rounded-lg">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <TouchFriendly key={tab.id}>
                  <ResponsiveButton
                    variant={activeTab === tab.id ? "default" : "ghost"}
                    size={{ xs: "sm" }}
                    fullWidth={{ xs: false }}
                    onClick={() => onTabChange?.(tab.id)}
                    className={cn(
                      "flex items-center gap-2 transition-all duration-200",
                      activeTab === tab.id && "bg-primary text-primary-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden xl:inline text-sm">{tab.label}</span>
                  </ResponsiveButton>
                </TouchFriendly>
              );
            })}
          </div>
        </div>

        {/* Mobile/Tablet Tabs */}
        <div className="block lg:hidden">
          <ResponsiveGrid
            cols={{ xs: 2, sm: 3, md: 5 }}
            gap="sm"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <TouchFriendly key={tab.id}>
                  <ResponsiveButton
                    variant={activeTab === tab.id ? "default" : "outline"}
                    size={{ xs: "sm" }}
                    fullWidth={{ xs: true }}
                    onClick={() => onTabChange?.(tab.id)}
                    className="flex flex-col items-center gap-1 h-auto py-3"
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-xs">{tab.label}</span>
                  </ResponsiveButton>
                </TouchFriendly>
              );
            })}
          </ResponsiveGrid>
        </div>
      </ResponsiveStack>
    </ResponsiveContainer>
  );

  const MobileNavigation = () => (
    <div className="space-y-2">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <TouchFriendly key={tab.id}>
            <button
              onClick={() => onTabChange?.(tab.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                activeTab === tab.id 
                  ? "bg-primary text-primary-foreground" 
                  : "hover:bg-accent"
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="font-medium">{tab.label}</span>
            </button>
          </TouchFriendly>
        );
      })}
    </div>
  );

  return (
    <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <ResponsiveNavigation
        mobileContent={<MobileNavigation />}
        breakpoint="lg"
      >
        <DesktopNavigation />
      </ResponsiveNavigation>
    </div>
  );
}

function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}