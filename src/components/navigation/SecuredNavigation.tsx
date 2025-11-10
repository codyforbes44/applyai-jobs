import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LogOut, Shield, Building2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useUserRoles, type AppRole } from "@/hooks/useUserRoles";
import { navigationSections } from '@/config/navigation';
import NavigationLink from './NavigationLink';
import { type NavigationItem } from '@/types/common';

interface SecuredNavigationProps {
  isMobile?: boolean;
  isCollapsed?: boolean;
  onNavigate?: () => void;
}

export default function SecuredNavigation({ isMobile = false, isCollapsed = false, onNavigate }: SecuredNavigationProps) {
  const { user, signOut } = useAuth();
  const { hasAnyRole, getPrimaryRole, userRoles, isAdmin, loading } = useUserRoles();

  const userRole = getPrimaryRole() || 'candidate';

  console.log('SecuredNavigation - User roles:', userRoles, 'Is Admin:', isAdmin, 'Loading:', loading);

  // Don't render navigation sections until roles are loaded
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="px-2">
          <div className="h-10 bg-muted animate-pulse rounded"></div>
        </div>
      </div>
    );
  }

  const getUserInitials = () => {
    if (user?.user_metadata?.full_name) {
      return user.user_metadata.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase();
    }
    return user?.email?.charAt(0)?.toUpperCase() || 'U';
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'admin': return 'destructive';
      case 'hr': return 'default';
      case 'employer': return 'default';
      default: return 'secondary';
    }
  };

  const renderNavigationSection = (title: string, items: NavigationItem[]) => {
    // For admins, show all items. For others, filter by roles
    const filteredItems = items.filter(item => {
      if (!item.roles) return true; // No role restriction
      return hasAnyRole(item.roles);
    });
    
    if (filteredItems.length === 0) return null;

    return (
      <div key={title} className="space-y-2">
        <div className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {title}
        </div>
        {filteredItems.map((item) => (
          <NavigationLink
            key={item.name}
            item={item}
            isMobile={isMobile}
            variant="sidebar"
            onNavigate={onNavigate}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* User Profile Section - show on mobile and desktop non-collapsed */}
      {(isMobile || !isCollapsed) && (
        <div className="space-y-3">
          <div className="flex items-center space-x-3 px-2">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="text-sm font-medium">
                {getUserInitials()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">
                {user?.user_metadata?.full_name || user?.email || 'User'}
              </div>
              <div className="flex items-center space-x-2 mt-1">
                <Badge variant={getRoleBadgeVariant(userRole)} className="text-xs">
                  {userRole === 'admin' && <Shield className="h-3 w-3 mr-1" />}
                  {userRole === 'hr' && <Building2 className="h-3 w-3 mr-1" />}
                  {userRole.charAt(0).toUpperCase() + userRole.slice(1)}
                </Badge>
              </div>
            </div>
          </div>
          <Separator />
        </div>
      )}

      {/* Collapsed state - just show avatar (desktop only) */}
      {isCollapsed && !isMobile && (
        <div className="flex justify-center pb-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs font-medium">
              {getUserInitials()}
            </AvatarFallback>
          </Avatar>
        </div>
      )}

      {/* Navigation Sections */}
      <div className="space-y-6">
        {/* Show all sections on mobile and desktop non-collapsed */}
        {(isMobile || !isCollapsed) && (
          <>
            {renderNavigationSection("Dashboard", navigationSections.main)}
            {renderNavigationSection("Tools", navigationSections.tools)}
            {hasAnyRole(["admin", "hr"] as AppRole[]) && renderNavigationSection("Administration", navigationSections.admin)}
            {renderNavigationSection("Account", navigationSections.account)}
          </>
        )}
        
        {/* Collapsed state - show only icons (desktop only) */}
        {isCollapsed && !isMobile && (
          <div className="space-y-1">
            {[...navigationSections.main, ...navigationSections.tools, ...(hasAnyRole(["admin", "hr"] as AppRole[]) ? navigationSections.admin : []), ...navigationSections.account]
              .filter(item => !item.roles || hasAnyRole(item.roles))
              .map((item) => (
                <NavigationLink
                  key={item.name}
                  item={item}
                  isMobile={false}
                  isCollapsed={true}
                  variant="sidebar"
                  onNavigate={onNavigate}
                />
              ))
            }
          </div>
        )}
      </div>

      {/* Sign Out */}
      {(isMobile || !isCollapsed) && (
        <div className="space-y-2">
          <Separator />
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => {
              signOut();
              onNavigate?.();
            }}
            className="w-full justify-start text-muted-foreground hover:text-foreground"
          >
            <LogOut className="h-4 w-4 mr-3" />
            Sign Out
          </Button>
        </div>
      )}
      
      {isCollapsed && !isMobile && (
        <div className="flex justify-center pt-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => {
              signOut();
              onNavigate?.();
            }}
            className="p-2"
            title="Sign Out"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}