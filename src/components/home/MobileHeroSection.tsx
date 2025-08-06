import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Sparkles, Zap, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useIsMobile } from "@/hooks/use-mobile";

export const MobileHeroSection = () => {
  const [jobTitle, setJobTitle] = useState("");
  const navigate = useNavigate();
  
  const isMobile = useIsMobile();

  const handleSearch = () => {
    navigate("/jobs");
  };

  const handleQuickApply = () => {
    navigate("/jobs");
  };

  return (
    <section className="relative bg-gradient-to-br from-primary/5 via-background to-secondary/5 pt-6 pb-12 overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="px-4 relative">
        {/* Mobile Hero */}
        <div className="text-center mb-8">
          <Badge variant="outline" className="mb-4 px-3 py-1 text-xs">
            <Sparkles className="h-3 w-3 mr-1" />
            AI-Powered
          </Badge>
          <h1 className="text-2xl font-bold text-foreground mb-3 leading-tight">
            Skip Applications,
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent block">
              Start AI Interviews
            </span>
          </h1>
          <p className="text-sm text-muted-foreground mb-4 px-2">
            Experience instant voice interviews with AI. Available 24/7 with real-time feedback.
          </p>
          <div className="bg-accent/20 rounded-lg p-3 mx-2 mb-6">
            <p className="text-xs text-muted-foreground">
              <strong>How it works:</strong> Apply to a job listed on AI Apply and details are shared with our recruiting agent. 
              Use "search by voice" for instant matching to relevant positions.
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-3 mb-8">
          <Button 
            onClick={handleQuickApply}
            size="lg" 
            className="w-full h-12 text-base font-medium bg-gradient-to-r from-primary to-secondary"
          >
            <Zap className="h-4 w-4 mr-2" />
            Find AI Interview Jobs
          </Button>
          
          {/* Quick Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by job title..."
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="pl-10 h-11 text-sm"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          
          {/* Voice Alternative */}
          <div className="text-center py-3 border-t border-border/30">
            <p className="text-xs text-muted-foreground mb-2">
              Or search by voice
            </p>
            <Button 
              variant="outline"
              size="sm"
              onClick={() => window.location.href = 'tel:+14782427759'}
              className="h-9 px-4 text-xs"
            >
              <Phone className="h-3 w-3 mr-2" />
              Call 478-AI-APPLY
            </Button>
          </div>
        </div>


        {/* Value Props */}
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="bg-accent/20 rounded-lg p-3">
            <div className="text-primary font-semibold text-lg">24/7</div>
            <div className="text-xs text-muted-foreground">Available</div>
          </div>
          <div className="bg-accent/20 rounded-lg p-3">
            <div className="text-primary font-semibold text-lg">Instant</div>
            <div className="text-xs text-muted-foreground">Feedback</div>
          </div>
        </div>
      </div>
    </section>
  );
};