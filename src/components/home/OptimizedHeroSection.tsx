
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ResponsiveContainer, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { ResponsiveButton } from "@/components/ui/responsive-components";
import { MobileOptimizedButton, MobileOptimizedCard } from "@/components/ui/mobile-optimized";
import { TouchFriendly } from "@/components/ui/mobile-components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useIsMobile } from "@/hooks/use-mobile";
import { 
  Search, 
  Sparkles, 
  Briefcase, 
  Clock, 
  Zap, 
  Mic, 
  Brain,
  TrendingUp,
  Users,
  CheckCircle
} from "lucide-react";

export const OptimizedHeroSection = () => {
  const [jobTitle, setJobTitle] = useState("");
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  
  const handleSearch = () => {
    navigate("/jobs");
  };
  
  const handleQuickApply = () => {
    navigate("/jobs");
  };

  const features = [
    { icon: Clock, text: "24/7 Available", subtext: "Interview anytime" },
    { icon: Zap, text: "Instant Results", subtext: "Real-time feedback" },
    { icon: Brain, text: "AI-Powered", subtext: "Smart matching" },
    { icon: Users, text: "Top Companies", subtext: "Premium partners" }
  ];

  const stats = [
    { value: "50K+", label: "Successful Placements" },
    { value: "95%", label: "Match Accuracy" },
    { value: "2min", label: "Average Setup" },
    { value: "24/7", label: "AI Availability" }
  ];

  return (
    <section className={cn(
      "relative bg-gradient-to-br from-primary/10 via-background to-secondary/10 overflow-hidden",
      isMobile ? "pt-4 pb-8 min-h-[85vh]" : "py-16 lg:py-24 min-h-[90vh]",
      "flex items-center"
    )}>
      {/* Background Effects */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5" />
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
      
      <ResponsiveContainer maxWidth="xl" padding="lg" className="relative w-full">
        <ResponsiveStack
          direction={{ xs: 'col', lg: 'row' }}
          gap="xl"
          align="center"
          className="min-h-full"
        >
          {/* Main Content */}
          <div className={cn(
            "flex-1 text-center lg:text-left space-y-6",
            isMobile && "space-y-4"
          )}>
            <TouchFriendly>
              <Badge 
                variant="outline" 
                className="mb-4 px-4 py-2 border-primary/30 bg-primary/5 backdrop-blur-sm animate-scale-in"
              >
                <Sparkles className="h-4 w-4 mr-2 animate-pulse-soft" />
                AI-Powered Career Platform
              </Badge>
            </TouchFriendly>
            
            <div className="space-y-4">
              <ResponsiveText
                as="h1"
                size={{ 
                  xs: '3xl', 
                  sm: '4xl', 
                  md: '5xl', 
                  lg: '6xl' 
                }}
                weight="bold"
                align={{ xs: 'center', lg: 'left' }}
                className="text-foreground leading-tight animate-fade-in"
              >
                Skip Applications,
                <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent block">
                  Start AI Interviews
                </span>
              </ResponsiveText>
              
              <ResponsiveText
                size={{ 
                  xs: 'lg', 
                  sm: 'xl',
                  lg: '2xl'
                }}
                align={{ xs: 'center', lg: 'left' }}
                className="text-muted-foreground leading-relaxed animate-slide-in-left max-w-2xl"
              >
                Experience instant voice interviews with AI. Get real-time feedback, 
                personalized job matching, and connect with top employers 24/7.
              </ResponsiveText>
            </div>
            
            {/* CTA Buttons */}
            <div className={cn(
              "space-y-4 animate-fade-in-up",
              !isMobile && "flex flex-col sm:flex-row gap-4 items-start"
            )}>
              <MobileOptimizedButton
                size="lg"
                onClick={handleQuickApply}
                fullWidth={isMobile}
                className="bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary transform hover:scale-105 transition-all duration-300 shadow-lg"
              >
                <Briefcase className="h-5 w-5 mr-2" />
                Start AI Interview Now
              </MobileOptimizedButton>
              
              {/* Search */}
              <div className={cn(
                "relative",
                isMobile ? "w-full" : "flex-1 max-w-md"
              )}>
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                  placeholder="Search by job title..." 
                  value={jobTitle} 
                  onChange={e => setJobTitle(e.target.value)}
                  className={cn(
                    "pl-12 border-2 focus:border-primary transition-colors",
                    isMobile ? "h-12 text-base" : "h-11"
                  )}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()} 
                />
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center justify-center lg:justify-start gap-4 text-sm text-muted-foreground animate-slide-in-left">
              <div className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Trusted by 1000+ companies</span>
              </div>
              <div className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>AI-verified profiles</span>
              </div>
            </div>
          </div>
          
          {/* Feature Showcase */}
          <div className="flex-1 w-full max-w-md mx-auto lg:max-w-none">
            <div className={cn(
              "grid gap-4 animate-fade-in",
              isMobile ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-1 lg:gap-3"
            )}>
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <MobileOptimizedCard
                    key={index}
                    interactive
                    className="bg-background/60 backdrop-blur-sm border-primary/10 hover:border-primary/20"
                  >
                    <div className="p-4 text-center lg:text-left">
                      <div className="flex items-center justify-center lg:justify-start gap-3 mb-2">
                        <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <div className="text-left">
                          <div className="font-semibold text-sm text-foreground">{feature.text}</div>
                          <div className="text-xs text-muted-foreground">{feature.subtext}</div>
                        </div>
                      </div>
                    </div>
                  </MobileOptimizedCard>
                );
              })}
            </div>

            {/* Stats */}
            <div className={cn(
              "mt-6 grid gap-4",
              isMobile ? "grid-cols-2" : "grid-cols-4 lg:grid-cols-2"
            )}>
              {stats.map((stat, index) => (
                <div key={index} className="text-center lg:text-left">
                  <div className="text-2xl font-bold text-primary">{stat.value}</div>
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </ResponsiveStack>
      </ResponsiveContainer>
    </section>
  );
};
