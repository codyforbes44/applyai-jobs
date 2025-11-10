import { useState, useEffect } from 'react';
import { Mic, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { VoiceAgentWidget } from './VoiceAgentWidget';

interface FloatingVoiceCTAProps {
  alwaysVisible?: boolean;
  scrollTrigger?: boolean;
  position?: 'bottom-left' | 'bottom-right' | 'bottom-center';
}

export const FloatingVoiceCTA = ({
  alwaysVisible = false,
  scrollTrigger = false,
  position = 'bottom-right',
}: FloatingVoiceCTAProps) => {
  const [isVisible, setIsVisible] = useState(alwaysVisible);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (alwaysVisible) {
      setIsVisible(true);
      return;
    }

    if (scrollTrigger) {
      const handleScroll = () => {
        const scrolled = window.scrollY > 300;
        setIsVisible(scrolled);
      };

      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
    }
  }, [alwaysVisible, scrollTrigger]);

  useEffect(() => {
    // Check if user previously dismissed
    const dismissed = localStorage.getItem('voice-cta-dismissed');
    if (dismissed) {
      setIsDismissed(true);
    }
  }, []);

  const handleDismiss = () => {
    setIsDismissed(true);
    localStorage.setItem('voice-cta-dismissed', 'true');
  };

  const handleOpen = () => {
    setIsExpanded(true);
  };

  const handleClose = () => {
    setIsExpanded(false);
  };

  if (!isVisible || isDismissed) return null;

  const positionClasses = {
    'bottom-left': 'bottom-6 left-6',
    'bottom-right': 'bottom-6 right-6',
    'bottom-center': 'bottom-6 left-1/2 -translate-x-1/2',
  };

  if (isExpanded) {
    return (
      <div className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl relative">
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 z-10"
            onClick={handleClose}
          >
            <X className="w-4 h-4" />
          </Button>
          
          <VoiceAgentWidget onEnd={handleClose} />
        </Card>
      </div>
    );
  }

  return (
    <div
      className={`fixed ${positionClasses[position]} z-40 animate-in fade-in slide-in-from-bottom-4 duration-500`}
    >
      <Card className="shadow-lg hover:shadow-xl transition-all duration-300 group">
        <div className="flex items-center gap-3 p-4">
          {!alwaysVisible && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={handleDismiss}
            >
              <X className="w-3 h-3" />
            </Button>
          )}
          
          <Button
            size="lg"
            onClick={handleOpen}
            className="gap-2 shadow-md hover:shadow-lg transition-all"
          >
            <div className="relative">
              <Mic className="w-5 h-5" />
              <div className="absolute inset-0 animate-ping opacity-75">
                <Mic className="w-5 h-5" />
              </div>
            </div>
            <span className="font-semibold">Talk to AI Agent</span>
          </Button>
        </div>
      </Card>
    </div>
  );
};
