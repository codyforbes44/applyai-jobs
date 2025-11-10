
import { Button } from "@/components/ui/button";
import { ArrowRight, MessageSquare, Mic, Loader2, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useIsMobile, useIsTablet } from "@/hooks/use-mobile";

export const CTASection = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isStarting, setIsStarting] = useState(false);
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const isNonDesktop = isMobile || isTablet;

  const handleStartInterview = async () => {
    if (isNonDesktop) {
      // Direct phone call for mobile/tablet
      window.location.href = "tel:+12512775924";
      return;
    }

    try {
      setIsStarting(true);
      
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Get signed URL for voice job search agent
      const { data, error } = await supabase.functions.invoke('voice-job-search', {
        body: { 
          action: 'start',
          mode: 'exploratory'
        }
      });

      if (error) throw error;

      if (data?.signed_url) {
        window.open(data.signed_url, 'AI Job Search', 'width=600,height=800,popup');
        
        toast({
          title: "🎙️ Voice Interview Started",
          description: "Talk naturally with our AI to explore opportunities",
        });
      } else {
        throw new Error('Unable to connect to voice agent');
      }
    } catch (error) {
      let errorMessage = "Failed to start voice interview. Please try again.";
      
      if (error instanceof Error) {
        if (error.message.includes('Permission denied')) {
          errorMessage = "Microphone access is required for voice interviews";
        } else if (error.message.includes('rate limit')) {
          errorMessage = "Daily session limit reached. Please try again tomorrow.";
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: "Connection Error",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <section className="py-16 md:py-24 bg-gradient-to-br from-primary/10 via-background to-accent/10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-primary/10 to-primary-hover/10 rounded-2xl p-8 md:p-12 border border-primary/20 shadow-xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 rounded-full text-sm font-medium text-primary mb-4">
              🚀 Limited Time: Priority Matching Enabled
            </div>
            
            <h2 className="text-3xl md:text-5xl font-bold mb-4 animate-fade-in-up">
              Join 2,847 Professionals Who{" "}
              <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
                Got Hired This Month
              </span>
            </h2>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-fade-in">
              Start your AI interview now and get matched with top employers in 48 hours. 
              Your next career opportunity is one click away.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6 animate-slide-in-up">
            <Button 
              size="lg" 
              onClick={handleStartInterview}
              disabled={isStarting}
              className="w-full sm:w-auto min-h-[56px] bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary shadow-lg text-base sm:text-lg px-6 sm:px-8 py-4 sm:py-6 active:scale-95 transition-transform"
            >
              {isNonDesktop ? (
                <>
                  <Phone className="ml-2 h-5 w-5" />
                  Call for Free AI Interview
                </>
              ) : isStarting ? (
                <>
                  <Loader2 className="ml-2 h-5 w-5 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  Start Your Free AI Interview
                  <Mic className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
            
            <Button 
              variant="outline" 
              size="lg"
              onClick={() => navigate('/dashboard')}
              className="w-full sm:w-auto min-h-[56px] text-base sm:text-lg px-6 sm:px-8 py-4 sm:py-6 active:scale-95 transition-transform"
            >
              Take 2-Min Career Assessment
            </Button>
          </div>

          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              ✓ No credit card required • ✓ Always free for job seekers • ✓ 95% get interviews within 7 days
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 pt-8 border-t border-primary/20">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary mb-1">15 min</div>
              <div className="text-sm text-muted-foreground">Average interview time</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary mb-1">48 hours</div>
              <div className="text-sm text-muted-foreground">To first employer match</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary mb-1">50K+</div>
              <div className="text-sm text-muted-foreground">Successful hires</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
