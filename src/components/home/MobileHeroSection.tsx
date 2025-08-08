import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Sparkles, Zap, Phone, Clock, Briefcase } from "lucide-react";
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
    <section className="relative bg-gradient-to-br from-primary/10 via-background to-accent/20 pt-8 pb-16 overflow-hidden min-h-[90vh] flex items-center">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent"></div>
      <div className="px-4 relative w-full">
        {/* Mobile Hero */}
        <div className="text-center mb-10 animate-fade-in">
          <Badge variant="outline" className="mb-6 px-4 py-2 text-sm border-primary/30 bg-primary/5 backdrop-blur-sm animate-scale-in">
            <Sparkles className="h-4 w-4 mr-2 animate-pulse-soft" />
            AI-Powered Interviews
          </Badge>
          <h1 className="text-3xl font-bold text-foreground mb-4 leading-tight animate-fade-in-up">
            Skip Applications,
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent block animate-bounce-gentle">
              Start AI Interviews
            </span>
          </h1>
          <p className="text-base text-muted-foreground mb-6 px-2 leading-relaxed animate-slide-in-left">
            Experience instant voice interviews with AI. Available 24/7 with real-time feedback.
          </p>
          <div className="bg-accent/30 backdrop-blur-sm rounded-2xl p-4 mx-2 mb-8 border border-accent/50 animate-scale-in">
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">How it works:</strong> Apply to a job listed on Apply AI and details are shared with our recruiting agent. 
              Use "search by voice" for instant matching to relevant positions.
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-4 mb-10 animate-fade-in-up">
          <Button 
            onClick={handleQuickApply}
            size="lg" 
            className="w-full h-14 text-lg font-medium bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary transform hover:scale-105 transition-all duration-300 shadow-lg rounded-xl"
          >
            <Briefcase className="h-5 w-5 mr-2" />
            Find AI Interview Jobs
          </Button>
          
          {/* Quick Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search by job title..."
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="pl-12 h-14 text-base border-2 focus:border-primary transition-colors rounded-xl"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          
          {/* Voice Alternative */}
          <div className="text-center py-4 border-t border-border/30">
            <p className="text-sm text-muted-foreground mb-3">
              Or search by voice
            </p>
            <Button 
              variant="outline"
              size="lg"
              onClick={() => window.location.href = 'tel:+14782427759'}
              className="h-12 px-6 text-sm border-2 hover:bg-accent/50 transition-all duration-300 hover:scale-105 rounded-xl"
            >
              <Phone className="h-4 w-4 mr-2" />
              Call 478-AI-APPLY
            </Button>
          </div>
        </div>


        {/* Value Props */}
        <div className="grid grid-cols-2 gap-4 text-center animate-slide-in-left">
          <Card className="bg-accent/30 backdrop-blur-sm rounded-2xl p-6 border-accent/50 hover:border-primary/40 transition-all duration-300 hover:shadow-lg hover:scale-105">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <Clock className="h-6 w-6 text-primary" />
            </div>
            <div className="text-primary font-bold text-xl mb-1">24/7</div>
            <div className="text-sm text-muted-foreground">Available Anytime</div>
          </Card>
          <Card className="bg-accent/30 backdrop-blur-sm rounded-2xl p-6 border-accent/50 hover:border-primary/40 transition-all duration-300 hover:shadow-lg hover:scale-105" style={{ animationDelay: '0.1s' }}>
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <Zap className="h-6 w-6 text-primary" />
            </div>
            <div className="text-primary font-bold text-xl mb-1">Instant</div>
            <div className="text-sm text-muted-foreground">Real-time Feedback</div>
          </Card>
        </div>
      </div>
    </section>
  );
};