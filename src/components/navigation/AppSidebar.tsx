import { BrainCircuit } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";
import SecuredNavigation from "./SecuredNavigation";
import { Link } from "react-router-dom";

export function AppSidebar() {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-border/50 bg-background/95 backdrop-blur-sm"
    >
      <SidebarHeader className="border-b border-border/50 p-4">
        <Link to="/" className="flex items-center space-x-2">
          <BrainCircuit className="h-6 w-6 text-primary flex-shrink-0" />
          {!isCollapsed && (
            <span className="text-lg font-bold text-foreground">Apply AI</span>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent className="p-4">
        <SecuredNavigation isCollapsed={isCollapsed} />
      </SidebarContent>

      <SidebarFooter className="border-t border-border/50 p-4">
        {!isCollapsed && (
          <div className="text-xs text-muted-foreground">
            © 2025 Apply AI
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
