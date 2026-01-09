import { Shield, Lock, CheckCircle2, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";

interface SecurityBadgesProps {
  variant?: "compact" | "detailed";
  className?: string;
}

export const SecurityBadges = ({ variant = "compact", className = "" }: SecurityBadgesProps) => {
  const badges = [
    { icon: Shield, label: "SOC 2 Type II", sublabel: "In Progress" },
    { icon: Lock, label: "256-bit Encryption", sublabel: "Active" },
    { icon: CheckCircle2, label: "GDPR Compliant", sublabel: "Active" },
    { icon: Eye, label: "CCPA Compliant", sublabel: "Active" },
  ];

  if (variant === "compact") {
    return (
      <div className={`flex flex-wrap gap-3 ${className}`}>
        {badges.map((badge) => (
          <Badge 
            key={badge.label}
            variant="outline" 
            className="px-3 py-1.5 bg-background/50 backdrop-blur-sm border-border"
          >
            <badge.icon className="h-3.5 w-3.5 mr-1.5 text-primary" />
            {badge.label}
          </Badge>
        ))}
      </div>
    );
  }

  return (
    <Card className={`border-border ${className}`}>
      <CardContent className="pt-6">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="h-5 w-5 text-primary" />
          <h3 className="font-semibold text-foreground">Enterprise-Grade Security</h3>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {badges.map((badge) => (
            <div key={badge.label} className="text-center p-3 rounded-lg bg-accent/50 border border-border">
              <badge.icon className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground">{badge.label}</p>
              <p className="text-xs text-muted-foreground mt-1">{badge.sublabel}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 text-center">
          <Link 
            to="/security-overview" 
            className="text-sm text-primary hover:underline inline-flex items-center gap-1"
          >
            View our full security overview
            <svg 
              className="h-4 w-4" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M9 5l7 7-7 7" 
              />
            </svg>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};

export default SecurityBadges;
