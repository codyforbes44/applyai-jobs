import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";
import { publicNavigation } from '@/config/navigation';
import NavigationLink from './NavigationLink';

interface PublicNavigationProps {
  isMobile?: boolean;
  onNavigate?: () => void;
}

export default function PublicNavigation({ isMobile = false, onNavigate }: PublicNavigationProps) {
  return (
    <div className="space-y-4">
      {/* Public Navigation Links */}
      <div className="space-y-2">
        {publicNavigation.map((item) => (
          <NavigationLink
            key={item.name}
            item={item}
            isMobile={isMobile}
            variant="sidebar"
            onNavigate={onNavigate}
          />
        ))}
      </div>

      {/* Auth Section */}
      <div className="pt-4 border-t border-border/50">
        <Button 
          variant="default" 
          size="sm" 
          asChild 
          className="w-full justify-start"
          onClick={onNavigate}
        >
          <Link to="/auth" className="flex items-center space-x-2">
            <User className="h-4 w-4" />
            <span>Sign In</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}