import { Button } from "@/components/ui/button";
import { ArrowRight, Play, Mic, Loader2, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useIsMobile, useIsTablet } from "@/hooks/use-mobile";

export default function FeaturesCTA() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isStarting, setIsStarting] = useState(false);
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const isNonDesktop = isMobile || isTablet;

  const handleStartInterview = async () => {
    if (isNonDesktop) {
      window.location.href = "tel:+12512775924";
      return;
    }

    try {
      setIsStarting(true);
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const { data, error } = await supabase.functions.invoke('voice-job-search', {
        body: { action: 'start', mode: 'exploratory' }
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
    <section className="py-20 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="animate-fade-in">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Ready to Transform Your Hiring?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of companies and candidates already using Apply AI to make better hiring decisions faster
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              onClick={handleStartInterview}
              disabled={isStarting}
              className="bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary shadow-lg text-base px-8 py-6"
            >
              {isNonDesktop ? (
                <>
                  <Phone className="mr-2 h-5 w-5" />
                  Call for Free AI Interview
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              ) : isStarting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Mic className="mr-2 h-5 w-5" />
                  Try AI Interview Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
            
            <Button 
              size="lg"
              variant="outline"
              onClick={() => navigate('/pricing')}
              className="text-base px-8 py-6"
            >
              View Pricing Plans
            </Button>
          </div>
          
          <p className="text-sm text-muted-foreground mt-6">
            No credit card required • 14-day free trial • Cancel anytime
          </p>
        </div>
      </div>
    </section>
  );
}
