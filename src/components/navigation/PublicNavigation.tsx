import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Building2, User, FileText, Shield, Users, Home, MessageCircle } from "lucide-react";

interface PublicNavigationProps {
  isMobile?: boolean;
  onNavigate?: () => void;
}

const publicNavigation = [
  { name: "Home", href: "/", icon: Home },
  { name: "Jobs", href: "/jobs", icon: FileText },
  { name: "Chat Search", href: "/ai-chat", icon: MessageCircle, hidden: true },
  { name: "Cybersecurity", href: "/cybersecurity", icon: Shield, hiddenOnMobile: true },
  { name: "Accessibility", href: "/accessibility", icon: Users, hiddenOnMobile: true },
  { name: "Employment Partners", href: "/employer-partnership", icon: Building2 },
];

export default function PublicNavigation({ isMobile = false, onNavigate }: PublicNavigationProps) {
  const location = useLocation();

  return (
    <div className="space-y-4">
      {/* Public Navigation Links */}
      <div className="space-y-2">
        {publicNavigation.filter(item => !item.hidden && !(isMobile && item.hiddenOnMobile)).map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.href;
          
          return (
            <Button
              key={item.name}
              variant={isActive ? "default" : "ghost"}
              size="sm"
              asChild
              className="w-full justify-start transition-all duration-200"
              onClick={onNavigate}
            >
              <Link to={item.href} className="flex items-center space-x-2">
                <Icon className="h-4 w-4" />
                <span>{item.name}</span>
              </Link>
            </Button>
          );
        })}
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