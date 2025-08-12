import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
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
  Shield,
  Target,
  Accessibility,
  Lock,
  ChevronDown,
  ChevronRight
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const adminSections = [
  {
    title: "AI Management",
    items: [
      { id: "ai-settings", title: "AI Settings", icon: Settings },
      { id: "ai-access", title: "AI Access", icon: Key },
      { id: "advanced", title: "Advanced AI", icon: Cog },
    ]
  },
  {
    title: "User Management", 
    items: [
      { id: "users", title: "Users", icon: Users },
      { id: "analytics", title: "Analytics", icon: BarChart3 },
    ]
  },
  {
    title: "Job Management",
    items: [
      { id: "jobs", title: "Jobs", icon: Briefcase },
      { id: "interviews", title: "Interviews", icon: Calendar },
      { id: "applications", title: "Applications", icon: FileCheck },
    ]
  },
  {
    title: "Integrations",
    items: [
      { id: "webhooks", title: "Webhooks", icon: Zap },
    ]
  },
  {
    title: "Specialized",
    items: [
      { id: "taxonomy", title: "Taxonomy", icon: Target },
      { id: "accessibility", title: "Accessibility", icon: Accessibility },
      { id: "cybersecurity", title: "Cybersecurity", icon: Lock },
    ]
  },
  {
    title: "Security",
    items: [
      { id: "security", title: "Security Test", icon: Shield },
    ]
  }
];

interface AdminSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function AdminSidebar({ activeTab, onTabChange }: AdminSidebarProps) {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const [expandedGroups, setExpandedGroups] = useState<string[]>(
    // Auto-expand the group containing the active tab
    adminSections
      .filter(section => section.items.some(item => item.id === activeTab))
      .map(section => section.title)
  );

  const toggleGroup = (groupTitle: string) => {
    if (collapsed) return; // Don't toggle when collapsed
    
    setExpandedGroups(prev => 
      prev.includes(groupTitle)
        ? prev.filter(title => title !== groupTitle)
        : [...prev, groupTitle]
    );
  };

  const isGroupExpanded = (groupTitle: string) => {
    return !collapsed && expandedGroups.includes(groupTitle);
  };

  const getNavClassName = (itemId: string) => {
    return itemId === activeTab 
      ? "bg-primary text-primary-foreground font-medium" 
      : "hover:bg-muted/50";
  };

  return (
    <Sidebar className={collapsed ? "w-14" : "w-64"} collapsible="icon">
      <SidebarTrigger className="m-2 self-end" />
      
      <SidebarContent>
        {adminSections.map((section) => {
          const isExpanded = isGroupExpanded(section.title);
          const hasActiveItem = section.items.some(item => item.id === activeTab);
          
          return (
            <SidebarGroup key={section.title}>
              <div className="flex items-center justify-between">
                <SidebarGroupLabel className="flex-1">
                  {!collapsed && section.title}
                </SidebarGroupLabel>
                {!collapsed && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto p-1"
                    onClick={() => toggleGroup(section.title)}
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-3 w-3" />
                    ) : (
                      <ChevronRight className="h-3 w-3" />
                    )}
                  </Button>
                )}
              </div>

              {(isExpanded || collapsed || hasActiveItem) && (
                <SidebarGroupContent>
                  <SidebarMenu>
                    {section.items.map((item) => (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton asChild>
                          <button
                            onClick={() => onTabChange(item.id)}
                            className={cn(
                              "w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors",
                              getNavClassName(item.id)
                            )}
                          >
                            <item.icon className="h-4 w-4 flex-shrink-0" />
                            {!collapsed && <span>{item.title}</span>}
                          </button>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              )}
            </SidebarGroup>
          );
        })}
      </SidebarContent>
    </Sidebar>
  );
}