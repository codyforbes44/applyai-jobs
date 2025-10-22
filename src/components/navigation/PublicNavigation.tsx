import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { User, Shield } from "lucide-react";
import { Separator } from "@/components/ui/separator";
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
        <div className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Explore
        </div>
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

      <Separator />

      {/* Auth Section */}
      <div className="space-y-2">
        <div className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Get Started
        </div>
        <Button 
          variant="default" 
          size="sm" 
          asChild 
          className="w-full justify-start font-semibold"
          onClick={onNavigate}
        >
          <Link to="/auth" className="flex items-center space-x-3">
            <User className="h-4 w-4 flex-shrink-0" />
            <div className="flex-1 text-left">
              <div className="font-semibold">Sign In / Sign Up</div>
              {isMobile && (
                <div className="text-xs opacity-90 mt-0.5">
                  Access your account or create new
                </div>
              )}
            </div>
          </Link>
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          asChild 
          className="w-full justify-start"
          onClick={onNavigate}
        >
          <Link to="/admin/auth" className="flex items-center space-x-3">
            <Shield className="h-4 w-4 flex-shrink-0 text-destructive" />
            <div className="flex-1 text-left">
              <div className="font-medium">Administrator Login</div>
              {isMobile && (
                <div className="text-xs text-muted-foreground mt-0.5">
                  Secure admin access only
                </div>
              )}
            </div>
          </Link>
        </Button>
      </div>
    </div>
  );
}