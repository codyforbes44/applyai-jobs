import { memo, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Play, MessageSquare, CheckCircle, Clock, Zap, Mic, Loader2, Phone, MicOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useHiringStats } from "@/hooks/useHiringStats";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useIsMobile, useIsTablet } from "@/hooks/use-mobile";

export const HeroSection = memo(() => {
  const navigate = useNavigate();
  const { hiredThisMonth, loading } = useHiringStats();
  const { toast } = useToast();
  const [isStarting, setIsStarting] = useState(false);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const isNonDesktop = isMobile || isTablet;

  const handleStartInterview = async () => {
    try {
      setIsStarting(true);
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const { data, error } = await supabase.functions.invoke('voice-job-search', {
        body: { action: 'start', mode: 'exploratory' }
      });

      if (error) throw error;

      if (data?.signed_url) {
        // Store URL and open in lightbox
        setSignedUrl(data.signed_url);
        
        toast({
          title: "🎙️ Voice Interview Started",
          description: "Talk naturally with our AI to explore opportunities",
        });
      } else {
        throw new Error('Unable to connect to voice agent');
      }
    } catch (error) {
      let errorTitle = "Connection Error";
      let errorMessage = "Failed to start voice interview. Please try again.";
      
      if (error instanceof Error) {
        if (error.message.includes('Permission denied') || error.message.includes('NotAllowedError')) {
          errorTitle = "Microphone Access Required";
          errorMessage = "Please allow microphone access to start the voice interview.";
        } else if (error.message.includes('rate limit') || error.message.includes('429')) {
          errorTitle = "Daily Limit Reached";
          errorMessage = "You've reached your daily interview limit. Please try again tomorrow.";
        } else if (error.message.includes('ELEVENLABS')) {
          errorTitle = "Service Unavailable";
          errorMessage = "Voice service is temporarily unavailable. Please try again later.";
        }
      }
      
      toast({
        title: errorTitle,
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsStarting(false);
    }
  };

  const benefits = [
    { icon: Clock, text: "24/7 Secure Interviews", color: "text-primary" },
    { icon: CheckCircle, text: "MFA Verified", color: "text-success" },
    { icon: Zap, text: "Fraud Protected", color: "text-primary" },
    { icon: ArrowRight, text: "Fast Hiring", color: "text-secondary" }
  ];

  // Full-screen lightbox when voice session is active
  if (signedUrl) {
    return (
      <div className="fixed inset-0 z-50 bg-background">
        <div className="h-full flex flex-col">
          <div className="flex items-center justify-between p-4 border-b bg-background/95 backdrop-blur">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 bg-success rounded-full animate-pulse" />
              <span className="text-sm font-medium">AI Voice Interview Active</span>
            </div>
            <Button 
              onClick={() => setSignedUrl(null)}
              variant="destructive"
              size="sm"
            >
              <MicOff className="h-4 w-4 mr-2" />
              End Session
            </Button>
          </div>
          
          <iframe
            src={signedUrl}
            className="flex-1 w-full border-0"
            allow="microphone"
            title="AI Voice Interview"
          />
        </div>
      </div>
    );
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/20">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-12">
        <div className="text-center animate-fade-in">
          {/* Trust Badges */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-6">
            <Badge variant="outline" className="px-4 py-2 text-sm border-primary/30 bg-primary/5 backdrop-blur-sm">
              🔒 Bank-Level Security • MFA Verified
            </Badge>
            <Badge variant="secondary" className="px-4 py-2 text-sm">
              🎯 {loading ? '...' : hiredThisMonth.toLocaleString()} hired this month
            </Badge>
            <Badge variant="outline" className="px-4 py-2 text-sm border-success/30 bg-success/5">
              ✓ 100% Fraud Protected
            </Badge>
          </div>
          
          {/* Main Headline */}
          <h1 className={cn(
            "text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 leading-tight",
            "max-w-5xl mx-auto"
          )}>
            Secure, Verified{" "}
            <span className="bg-gradient-to-r from-primary via-primary-hover to-secondary bg-clip-text text-transparent">
              AI Job Interviews
            </span>
          </h1>
          
          <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-8 leading-relaxed px-4">
            Multi-factor authentication • Background checks • Identity verification
            <br className="hidden sm:block" />
            The most secure AI hiring platform. Start your verified interview today.
          </p>
          
          {/* Benefits Grid - Mobile Optimized */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-4xl mx-auto mb-8 px-4">
            {benefits.map((benefit, idx) => (
              <div 
                key={idx}
                className="flex flex-col sm:flex-row items-center gap-2 p-3 rounded-lg bg-background/50 backdrop-blur-sm border border-primary/10 hover:border-primary/30 transition-all duration-300 hover:scale-105"
              >
                <benefit.icon className={cn("h-5 w-5", benefit.color)} />
                <span className="text-xs sm:text-sm font-medium text-center sm:text-left">{benefit.text}</span>
              </div>
            ))}
          </div>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-6 px-4">
            <Button 
              size="lg" 
              onClick={handleStartInterview}
              disabled={isStarting}
              className="w-full sm:w-auto min-h-[56px] bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary shadow-lg text-base sm:text-lg px-6 sm:px-8 py-4 sm:py-6 transform hover:scale-105 active:scale-95 transition-all duration-300"
            >
              {isStarting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Mic className="mr-2 h-5 w-5" />
                  Start Free AI Interview
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
            
            <Button 
              variant="outline" 
              size="lg"
              onClick={() => navigate('/ai-chat')}
              className="w-full sm:w-auto min-h-[56px] group text-base sm:text-lg px-6 sm:px-8 py-4 sm:py-6 border-2 hover:bg-primary/5 transform hover:scale-105 active:scale-95 transition-all duration-300"
            >
              <MessageSquare className="mr-2 h-5 w-5" />
              Chat with AI Assistant
            </Button>
          </div>

          <p className="text-xs sm:text-sm text-muted-foreground mb-12 px-4">
            ✓ MFA Verified • ✓ Always free for job seekers • ✓ Fraud Protection Included
          </p>
          
          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto px-4">
            <div className="text-center p-6 rounded-xl bg-background/50 backdrop-blur-sm border border-success/20 hover:border-success/40 transition-all duration-300 hover:shadow-lg">
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
              <h2 className="font-semibold mb-2 text-base sm:text-lg">MFA Verified</h2>
              <p className="text-sm text-muted-foreground">6-digit code authentication for every interview</p>
            </div>
            
            <div className="text-center p-6 rounded-xl bg-background/50 backdrop-blur-sm border border-primary/10 hover:border-primary/30 transition-all duration-300 hover:shadow-lg">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
              <h2 className="font-semibold mb-2 text-base sm:text-lg">Background Checks</h2>
              <p className="text-sm text-muted-foreground">ID & education verification included</p>
            </div>
            
            <div className="text-center p-6 rounded-xl bg-background/50 backdrop-blur-sm border border-primary/10 hover:border-primary/30 transition-all duration-300 hover:shadow-lg">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Play className="h-6 w-6 text-primary" />
              </div>
              <h2 className="font-semibold mb-2 text-base sm:text-lg">Fraud Protection</h2>
              <p className="text-sm text-muted-foreground">Anti-deepfake & identity verification</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

HeroSection.displayName = 'HeroSection';
