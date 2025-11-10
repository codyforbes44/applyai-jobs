import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Mic, X, Minimize2 } from "lucide-react";
import { VoiceAgentWidget } from "./VoiceAgentWidget";

interface FloatingVoiceCTAProps {
  alwaysVisible?: boolean;
  scrollTrigger?: boolean;
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
}

export const FloatingVoiceCTA = ({ 
  alwaysVisible = false,
  scrollTrigger = false,
  position = 'bottom-right'
}: FloatingVoiceCTAProps) => {
  const [isVisible, setIsVisible] = useState(alwaysVisible);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    if (alwaysVisible) {
      setIsVisible(true);
      return;
    }

    if (scrollTrigger) {
      // Check if user has previously dismissed
      const dismissed = localStorage.getItem('voice-cta-dismissed');
      if (dismissed) {
        setIsDismissed(true);
        return;
      }

      const handleScroll = () => {
        const scrolled = window.scrollY > 300;
        setIsVisible(scrolled && !isDismissed);
      };

      window.addEventListener('scroll', handleScroll);
      handleScroll(); // Check initial state

      return () => window.removeEventListener('scroll', handleScroll);
    }
  }, [alwaysVisible, scrollTrigger, isDismissed]);

  const handleDismiss = () => {
    setIsVisible(false);
    setIsExpanded(false);
    setIsDismissed(true);
    localStorage.setItem('voice-cta-dismissed', 'true');
  };

  const handleToggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  if (!isVisible || isDismissed) return null;

  const positionClasses = {
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'bottom-center': 'bottom-6 left-1/2 -translate-x-1/2',
  };

  // On mobile, always use bottom-center and full width
  const mobilePosition = 'bottom-4 left-4 right-4';

  return (
    <div 
      className={`fixed z-50 md:${positionClasses[position]} ${mobilePosition}`}
    >
      {!isExpanded ? (
        // Collapsed: Floating button
        <div className="flex items-center gap-2 justify-end">
          <Button
            onClick={handleToggleExpand}
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-300 rounded-full px-6 py-6 animate-in fade-in slide-in-from-bottom-5 duration-500"
          >
            <Mic className="h-5 w-5 mr-2" />
            <span className="font-semibold">Talk to AI Agent</span>
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDismiss}
            className="rounded-full bg-background hover:bg-muted shadow-md"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        // Expanded: Panel with widget
        <Card className="w-full md:w-[450px] h-[70vh] md:h-[600px] max-h-[600px] shadow-2xl animate-in slide-in-from-bottom-4 fade-in zoom-in-95 duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Mic className="h-5 w-5 text-primary" />
                AI Career Assistant
              </CardTitle>
              <CardDescription>
                Have a voice conversation for career guidance
              </CardDescription>
            </div>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleToggleExpand}
                className="h-8 w-8 rounded-full hover:bg-muted"
              >
                <Minimize2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleDismiss}
                className="h-8 w-8 rounded-full hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="flex-1 overflow-hidden pb-6">
            <VoiceAgentWidget />
          </CardContent>
        </Card>
      )}
    </div>
  );
};
