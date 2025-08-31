
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Sparkles, Briefcase, Clock, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const MobileHeroSection = () => {
  const [jobTitle, setJobTitle] = useState("");
  const navigate = useNavigate();
  
  const handleSearch = () => {
    navigate("/jobs");
  };
  
  const handleQuickApply = () => {
    navigate("/jobs");
  };

  return (
    <section className="relative bg-gradient-to-br from-primary/10 via-background to-secondary/10 pt-2 pb-4 overflow-hidden min-h-[90vh] flex items-center">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent"></div>
      
      <div className="max-w-md mx-auto px-4 relative w-full">
        <div className="text-center">
          <Badge variant="outline" className="mb-4 px-3 py-2 text-sm border-primary/30 bg-primary/5 backdrop-blur-sm animate-scale-in">
            <Sparkles className="h-4 w-4 mr-2 animate-pulse-soft" />
            AI-Powered Hiring
          </Badge>
          
          <h1 className="text-3xl font-bold text-foreground mb-4 leading-tight animate-fade-in">
            Skip Applications,
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent block animate-bounce-gentle">
              Start AI Interviews
            </span>
          </h1>
          
          <p className="text-base text-muted-foreground mb-6 leading-relaxed animate-slide-in-left">
            Experience instant voice interviews with AI. Get hired faster with real-time feedback.
          </p>
          
          <div className="space-y-4 mb-6 animate-fade-in-up">
            <Button onClick={handleQuickApply} size="lg" className="w-full h-14 text-lg font-medium bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary transform hover:scale-105 transition-all duration-300 shadow-lg rounded-xl">
              <Briefcase className="h-5 w-5 mr-2" />
              Find Jobs with AI Interviews
            </Button>
            
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                placeholder="Search by job title..." 
                value={jobTitle} 
                onChange={e => setJobTitle(e.target.value)} 
                className="pl-12 h-14 text-base border-2 focus:border-primary transition-colors rounded-xl" 
                onKeyDown={e => e.key === 'Enter' && handleSearch()} 
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-center animate-slide-in-left">
            <div className="bg-accent/30 backdrop-blur-sm rounded-2xl p-4 border-accent/50 hover:border-primary/40 transition-all duration-300 hover:shadow-lg hover:scale-105">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <div className="text-primary font-bold text-lg mb-1">24/7</div>
              <div className="text-xs text-muted-foreground">Available Anytime</div>
            </div>
            <div className="bg-accent/30 backdrop-blur-sm rounded-2xl p-4 border-accent/50 hover:border-primary/40 transition-all duration-300 hover:shadow-lg hover:scale-105">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <Zap className="h-5 w-5 text-primary" />
              </div>
              <div className="text-primary font-bold text-lg mb-1">Instant</div>
              <div className="text-xs text-muted-foreground">Real-time Feedback</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
