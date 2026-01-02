import { Button } from "@/components/ui/button";
import { ArrowRight, MessageSquare, Mic, Loader2, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { ResponsiveButton } from "@/components/ui/responsive-components";
import { TOUCH_TARGETS } from "@/config/responsiveConfig";

export const CTASection = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isStarting, setIsStarting] = useState(false);

  const handleStartInterview = async () => {
    try {
      setIsStarting(true);
      
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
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
    <section className="py-12 sm:py-16 md:py-24 bg-gradient-to-br from-primary/10 via-background to-accent/10">
      <ResponsiveContainer maxWidth="lg" padding="lg">
        <div className="bg-gradient-to-r from-primary/10 to-primary-hover/10 rounded-xl sm:rounded-2xl p-6 sm:p-8 md:p-12 border border-primary/20 shadow-xl">
          <div className="text-center mb-6 sm:mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-primary/20 rounded-full text-xs sm:text-sm font-medium text-primary mb-3 sm:mb-4">
              🎙️ AI-Powered Voice Interviews
            </div>
            
            <ResponsiveText
              as="h2"
              size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '5xl' }}
              weight="bold"
              className="mb-3 sm:mb-4 animate-fade-in-up"
            >
              Take the First Step Toward{" "}
              <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
                Your Next Role
              </span>
            </ResponsiveText>
            
            <ResponsiveText
              size={{ mobile: 'base', tabletPortrait: 'lg', desktop: 'xl' }}
              className="text-muted-foreground mb-6 sm:mb-8 max-w-2xl mx-auto animate-fade-in"
            >
              Complete your AI interview and share your verified experience with employers 
              looking for candidates like you.
            </ResponsiveText>
          </div>
          
          <ResponsiveStack
            direction={{ mobile: 'col', tabletPortrait: 'row' }}
            gap="sm"
            justify="center"
            className="mb-4 sm:mb-6 animate-slide-in-up"
          >
            <ResponsiveButton 
              size={{ mobile: "lg", desktop: "lg" }}
              fullWidth={{ mobile: true, tabletPortrait: false }}
              onClick={handleStartInterview}
              disabled={isStarting}
              className="bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary shadow-lg active:scale-95 transition-transform"
            >
              {isStarting ? (
                <>
                  <Loader2 className="ml-2 h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  Start Your Free AI Interview
                  <Mic className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
                </>
              )}
            </ResponsiveButton>
            
            <ResponsiveButton 
              variant="outline"
              size={{ mobile: "lg", desktop: "lg" }}
              fullWidth={{ mobile: true, tabletPortrait: false }}
              onClick={() => navigate('/dashboard')}
              className="active:scale-95 transition-transform"
            >
              Take 2-Min Career Assessment
            </ResponsiveButton>
          </ResponsiveStack>

          <div className="text-center">
            <ResponsiveText
              size={{ mobile: 'xs', tabletPortrait: 'sm' }}
              className="text-muted-foreground"
            >
              ✓ No credit card required • ✓ Always free for job seekers • ✓ Secure & Verified
            </ResponsiveText>
          </div>

          <ResponsiveGrid
            cols={{ mobile: 1, tabletPortrait: 3 }}
            gap="md"
            className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-primary/20"
          >
            <div className="text-center">
              <ResponsiveText
                size={{ mobile: 'xl', tabletPortrait: '2xl' }}
                weight="bold"
                className="text-primary mb-1"
              >
                Quick Process
              </ResponsiveText>
              <ResponsiveText
                size={{ mobile: 'xs', tabletPortrait: 'sm' }}
                className="text-muted-foreground"
              >
                Complete in one session
              </ResponsiveText>
            </div>
            <div className="text-center">
              <ResponsiveText
                size={{ mobile: 'xl', tabletPortrait: '2xl' }}
                weight="bold"
                className="text-primary mb-1"
              >
                AI-Verified
              </ResponsiveText>
              <ResponsiveText
                size={{ mobile: 'xs', tabletPortrait: 'sm' }}
                className="text-muted-foreground"
              >
                Skills & experience validated
              </ResponsiveText>
            </div>
            <div className="text-center">
              <ResponsiveText
                size={{ mobile: 'xl', tabletPortrait: '2xl' }}
                weight="bold"
                className="text-primary mb-1"
              >
                Employer Access
              </ResponsiveText>
              <ResponsiveText
                size={{ mobile: 'xs', tabletPortrait: 'sm' }}
                className="text-muted-foreground"
              >
                Share with hiring companies
              </ResponsiveText>
            </div>
          </ResponsiveGrid>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
