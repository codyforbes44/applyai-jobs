import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { type NavigationItem } from '@/types/common';

interface NavigationLinkProps {
  item: NavigationItem;
  isMobile?: boolean;
  isCollapsed?: boolean;
  variant?: 'default' | 'sidebar';
  onNavigate?: () => void;
}

export default function NavigationLink({ 
  item, 
  isMobile = false,
  isCollapsed = false,
  variant = 'default',
  onNavigate 
}: NavigationLinkProps) {
  const location = useLocation();
  
  const isActive = (href: string) => {
    // Handle query parameter navigation for admin tabs
    if (href.includes('?tab=')) {
      const [path, query] = href.split('?');
      return location.pathname === path && location.search.includes(query);
    }
    return location.pathname === href;
  };

  const Icon = item.icon;
  const active = isActive(item.href);

  if (variant === 'sidebar') {
    // Collapsed state - icon only with tooltip
    if (isCollapsed) {
      return (
        <Button
          variant={active ? "default" : "ghost"}
          size="sm"
          asChild
          className="w-full justify-center p-2 transition-all duration-200"
          onClick={onNavigate}
          title={item.name}
        >
          <Link to={item.href}>
            <Icon className="h-4 w-4" />
          </Link>
        </Button>
      );
    }

    // Full sidebar state
    return (
      <Button
        variant={active ? "default" : "ghost"}
        size="sm"
        asChild
        className={`w-full justify-start transition-all duration-200 ${
          isMobile ? 'h-auto py-3' : ''
        }`}
        onClick={onNavigate}
      >
        <Link to={item.href} className="flex items-center space-x-3">
          <Icon className="h-4 w-4 flex-shrink-0" />
          <div className="flex-1 text-left">
            <div className="font-medium">{item.name}</div>
            {isMobile && item.description && (
              <div className="text-xs text-muted-foreground mt-0.5">
                {item.description}
              </div>
            )}
          </div>
        </Link>
      </Button>
    );
  }

  return (
    <Button
      variant={active ? "default" : "ghost"}
      size="sm"
      asChild
      className="transition-all duration-200"
      onClick={onNavigate}
    >
      <Link to={item.href} className="flex items-center space-x-2">
        <Icon className="h-4 w-4" />
        <span>{item.name}</span>
      </Link>
    </Button>
  );
}