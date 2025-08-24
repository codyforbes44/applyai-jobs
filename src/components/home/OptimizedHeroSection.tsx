import React, { memo, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Sparkles, ArrowRight, Briefcase, Clock, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usePerformanceTracking } from "@/hooks/usePerformanceMonitoring";

interface OptimizedHeroSectionProps {
  className?: string;
}

export const OptimizedHeroSection = memo(({ className }: OptimizedHeroSectionProps) => {
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");
  const navigate = useNavigate();
  const { recordCustomMetric } = usePerformanceTracking();

  const handleSearch = useCallback(() => {
    recordCustomMetric('hero_search_click', 1, { hasQuery: jobTitle ? 'true' : 'false' });
    navigate("/jobs", { state: { searchQuery: jobTitle, location } });
  }, [navigate, jobTitle, location, recordCustomMetric]);

  const handleQuickApply = useCallback(() => {
    recordCustomMetric('hero_quick_apply_click', 1);
    navigate("/jobs");
  }, [navigate, recordCustomMetric]);

  const handleJobTitleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setJobTitle(e.target.value);
  }, []);

  const handleLocationChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setLocation(e.target.value);
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  }, [handleSearch]);

  return (
    <section className={`relative bg-gradient-to-br from-primary/10 via-background to-secondary/10 pt-2 md:pt-16 lg:pt-20 pb-4 md:pb-8 overflow-hidden min-h-[90vh] md:min-h-0 flex items-center md:block ${className || ''}`}>
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent md:hidden"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative w-full">
        <div className="text-center mb-8 md:mb-12">
          {/* Mobile Badge */}
          <Badge variant="outline" className="mb-4 md:mb-6 px-3 md:px-4 py-2 text-sm border-primary/30 bg-primary/5 backdrop-blur-sm animate-scale-in md:hidden">
            <Sparkles className="h-4 w-4 mr-2 animate-pulse-soft" />
            AI-Powered Interviews
          </Badge>
          
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-4 md:mb-6 leading-tight animate-fade-in md:animate-none">
            <span className="md:hidden">
              Skip Applications,
              <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent block animate-bounce-gentle">
                Start AI Interviews
              </span>
            </span>
            <span className="hidden md:block">
              The Future of Hiring is
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent block">
                AI-Powered by Apply AI
              </span>
            </span>
          </h1>
          
          {/* Search Bar - Mobile First, Desktop Below */}
          <div className="max-w-4xl mx-auto mb-6 md:mb-8 md:order-2">
            {/* Mobile Quick Actions */}
            <div className="space-y-4 mb-6 animate-fade-in-up md:hidden">
              <Button 
                onClick={handleQuickApply} 
                size="lg" 
                className="w-full h-14 text-lg font-medium bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary transform hover:scale-105 transition-all duration-300 shadow-lg rounded-xl"
              >
                <Briefcase className="h-5 w-5 mr-2" />
                Find AI Interview Jobs
              </Button>
              
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                  placeholder="Search by job title..." 
                  value={jobTitle} 
                  onChange={handleJobTitleChange} 
                  className="pl-12 h-14 text-base border-2 focus:border-primary transition-colors rounded-xl" 
                  onKeyDown={handleKeyDown} 
                />
              </div>
            </div>
            
            {/* Desktop Search Bar */}
            <Card className="shadow-2xl border-0 bg-background/95 backdrop-blur-sm hidden md:block">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                      placeholder="Job title, keywords, or company" 
                      value={jobTitle} 
                      onChange={handleJobTitleChange} 
                      className="pl-10 h-14 text-base border-border/50 focus:border-primary" 
                      onKeyDown={handleKeyDown} 
                    />
                  </div>
                  <div className="flex-1 relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                      placeholder="City, state, or remote" 
                      value={location} 
                      onChange={handleLocationChange} 
                      className="pl-10 h-14 text-base border-border/50 focus:border-primary" 
                      onKeyDown={handleKeyDown} 
                    />
                  </div>
                  <Button onClick={handleSearch} size="lg" className="h-14 px-8 text-base font-medium bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90">
                    Start AI Interview
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <p className="text-base md:text-xl text-muted-foreground max-w-3xl mx-auto mb-6 md:mb-8 px-2 md:px-0 leading-relaxed animate-slide-in-left md:animate-none md:order-3">
            Experience instant voice interviews with AI. Available 24/7 with real-time feedback.
            <span className="hidden md:inline"> Skip traditional applications and connect directly with opportunities.</span>
          </p>
          
          {/* Mobile Value Props */}
          <div className="grid grid-cols-2 gap-4 text-center animate-slide-in-left md:hidden mb-8">
            <Card className="bg-accent/30 backdrop-blur-sm rounded-2xl p-4 md:p-6 border-accent/50 hover:border-primary/40 transition-all duration-300 hover:shadow-lg hover:scale-105">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2 md:mb-3">
                <Clock className="h-5 w-5 md:h-6 md:w-6 text-primary" />
              </div>
              <div className="text-primary font-bold text-lg md:text-xl mb-1">24/7</div>
              <div className="text-xs md:text-sm text-muted-foreground">Available Anytime</div>
            </Card>
            <Card className="bg-accent/30 backdrop-blur-sm rounded-2xl p-4 md:p-6 border-accent/50 hover:border-primary/40 transition-all duration-300 hover:shadow-lg hover:scale-105">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2 md:mb-3">
                <Zap className="h-5 w-5 md:h-6 md:w-6 text-primary" />
              </div>
              <div className="text-primary font-bold text-lg md:text-xl mb-1">Instant</div>
              <div className="text-xs md:text-sm text-muted-foreground">Real-time Feedback</div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
});

OptimizedHeroSection.displayName = 'OptimizedHeroSection';

// Export both for backward compatibility
export const HeroSection = OptimizedHeroSection;