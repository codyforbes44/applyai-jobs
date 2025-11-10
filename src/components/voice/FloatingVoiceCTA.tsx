import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Mic, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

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
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(alwaysVisible);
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
    setIsDismissed(true);
    localStorage.setItem('voice-cta-dismissed', 'true');
  };

  const handleClick = () => {
    navigate('/ai-chat');
  };

  if (!isVisible || isDismissed) return null;

  const positionClasses = {
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'bottom-center': 'bottom-6 left-1/2 -translate-x-1/2',
  };

  return (
    <div 
      className={`fixed ${positionClasses[position]} z-40 animate-in fade-in slide-in-from-bottom-5 duration-500`}
    >
      <div className="flex items-center gap-2">
        <Button
          onClick={handleClick}
          size="lg"
          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-300 rounded-full px-6 py-6"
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
    </div>
  );
};
