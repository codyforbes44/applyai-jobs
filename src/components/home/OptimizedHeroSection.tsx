
import { memo } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Play, MessageSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const OptimizedHeroSection = memo(() => {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/20">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center animate-fade-in">
          {/* Trust Indicator */}
          <Badge variant="outline" className="mb-4 px-4 py-2 text-sm border-primary/30 bg-primary/5">
            ✨ Trusted by 50,000+ Professionals
          </Badge>
          
          <Badge variant="secondary" className="mb-6 px-4 py-2 text-sm">
            🎯 2,847 professionals got hired this month
          </Badge>
          
          <h1 className="text-4xl md:text-7xl font-bold text-foreground mb-6 leading-tight">
            Find Your Next Career{" "}
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
              with AI-Powered Interviews
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-8 leading-relaxed">
            Skip traditional applications. Start instant AI voice interviews 24/7. 
            Get real-time feedback and connect with top employers faster.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-6">
            <Button 
              size="lg" 
              onClick={() => navigate('/interview')}
              className="bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary shadow-lg text-lg px-8 py-6"
            >
              <Play className="mr-2 h-5 w-5" />
              Start Free AI Interview
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            
            <Button 
              variant="outline" 
              size="lg"
              onClick={() => navigate('/ai-chat')}
              className="group text-lg px-8 py-6"
            >
              <MessageSquare className="mr-2 h-5 w-5" />
              Chat with AI Assistant
            </Button>
          </div>

          <p className="text-sm text-muted-foreground mb-12">
            ✓ No credit card required • ✓ Always free for job seekers • ✓ 5-minute setup
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Play className="h-6 w-6 text-primary" />
              </div>
              <h2 className="font-semibold mb-2">Instant Interviews</h2>
              <p className="text-sm text-muted-foreground">24/7 availability for job interviews</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
              <h2 className="font-semibold mb-2">AI Feedback</h2>
              <p className="text-sm text-muted-foreground">Real-time insights on your responses</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <ArrowRight className="h-6 w-6 text-primary" />
              </div>
              <h2 className="font-semibold mb-2">Job Matching</h2>
              <p className="text-sm text-muted-foreground">Connect with real opportunities</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

OptimizedHeroSection.displayName = 'OptimizedHeroSection';
