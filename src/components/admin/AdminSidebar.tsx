import { useState } from "react";
import { Settings, ChevronDown, ChevronRight, Search, Lock } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { adminSections } from "@/config/adminSections";
import { usePageAccess } from "@/hooks/usePageAccess";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface AdminSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function AdminSidebar({ activeTab, onTabChange }: AdminSidebarProps) {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const [searchQuery, setSearchQuery] = useState("");
  const { getAccessibleSections, loading: accessLoading } = usePageAccess();
  const accessibleSections = getAccessibleSections();
  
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
    // When collapsed, show items if group contains active item
    if (collapsed) {
      return adminSections.find(s => s.title === groupTitle)?.items.some(item => item.id === activeTab);
    }
    return expandedGroups.includes(groupTitle);
  };

  // Filter sections based on search query AND user access
  const filteredSections = adminSections.map(section => ({
    ...section,
    items: section.items.filter(item => {
      // Check search match
      const matchesSearch = searchQuery === "" || 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Check access (show all during loading or if user has access)
      const hasAccess = accessLoading || accessibleSections.includes(item.id);
      
      return matchesSearch && hasAccess;
    })
  })).filter(section => section.items.length > 0);

  const getNavClassName = (itemId: string) => {
    return itemId === activeTab 
      ? "bg-primary text-primary-foreground font-medium" 
      : "hover:bg-muted/50";
  };

  return (
    <Sidebar side="right" className={collapsed ? "w-14" : "w-64"} collapsible="icon">
      
      <SidebarHeader className="border-b border-sidebar-border bg-sidebar">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Settings className="h-4 w-4" />
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <h2 className="font-semibold text-sm tracking-tight truncate">Apply AI Admin</h2>
              <p className="text-xs text-muted-foreground truncate">Platform Management</p>
            </div>
          )}
        </div>
        
        {!collapsed && (
          <div className="px-3 pb-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-8 bg-sidebar-accent/50 border-sidebar-border focus:bg-background"
              />
            </div>
          </div>
        )}
      </SidebarHeader>
      
      <SidebarContent>
        {filteredSections.map((section) => {
          const isExpanded = isGroupExpanded(section.title);
          const hasActiveItem = section.items.some(item => item.id === activeTab);
          const SectionIcon = section.icon;
          
          return (
            <SidebarGroup key={section.title}>
              <div className="flex items-center justify-between">
                <SidebarGroupLabel className="flex items-center gap-2 flex-1">
                  <SectionIcon className="h-4 w-4 text-muted-foreground" />
                  {!collapsed && (
                    <span className="font-medium">{section.title}</span>
                  )}
                </SidebarGroupLabel>
                {!collapsed && section.items.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto p-1 hover:bg-sidebar-accent"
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

              {(isExpanded || collapsed || hasActiveItem || searchQuery) && (
                <SidebarGroupContent>
                  <SidebarMenu>
                    {section.items.map((item) => {
                      const isActive = item.id === activeTab;
                      const hasAccess = accessLoading || accessibleSections.includes(item.id);
                      
                      return (
                        <SidebarMenuItem key={item.id}>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <SidebarMenuButton asChild>
                                  <button
                                    onClick={() => hasAccess && onTabChange(item.id)}
                                    disabled={!hasAccess}
                                    className={cn(
                                      "w-full flex items-start gap-3 px-3 py-2.5 text-sm rounded-md transition-all duration-200",
                                      isActive 
                                        ? "bg-primary text-primary-foreground font-medium shadow-sm" 
                                        : hasAccess 
                                          ? "hover:bg-sidebar-accent/80" 
                                          : "opacity-50 cursor-not-allowed"
                                    )}
                                  >
                                    <item.icon className={cn(
                                      "h-4 w-4 flex-shrink-0 mt-0.5",
                                      isActive ? "text-primary-foreground" : "text-muted-foreground"
                                    )} />
                                    {!collapsed && (
                                      <>
                                        <div className="flex flex-col items-start min-w-0">
                                          <span className={cn(
                                            "truncate",
                                            isActive ? "text-primary-foreground" : "text-sidebar-foreground"
                                          )}>
                                            {item.title}
                                          </span>
                                          {item.description && !isActive && (
                                            <span className="text-xs text-muted-foreground truncate">
                                              {item.description}
                                            </span>
                                          )}
                                        </div>
                                        {!hasAccess && (
                                          <Lock className="h-3 w-3 ml-auto text-muted-foreground" />
                                        )}
                                        {isActive && hasAccess && (
                                          <Badge variant="secondary" className="ml-auto">
                                            Active
                                          </Badge>
                                        )}
                                      </>
                                    )}
                                  </button>
                                </SidebarMenuButton>
                              </TooltipTrigger>
                              {!hasAccess && (
                                <TooltipContent>
                                  <p>You don't have access to this section</p>
                                </TooltipContent>
                              )}
                            </Tooltip>
                          </TooltipProvider>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              )}
            </SidebarGroup>
          );
        })}
        
        {/* No results state */}
        {searchQuery && filteredSections.length === 0 && !collapsed && (
          <div className="p-4 text-center">
            <p className="text-sm text-muted-foreground">
              No admin tools found for "{searchQuery}"
            </p>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}