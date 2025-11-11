import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Smartphone, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { IOSInstallInstructions } from './IOSInstallInstructions';
import { trackEvent } from '@/utils/analytics';

export const InstallPromptBanner = () => {
  const {
    showPrompt,
    platform,
    isStandalone,
    isInstallable,
    promptInstall,
    dismissPrompt,
  } = usePWAInstall();

  const [showIOSInstructions, setShowIOSInstructions] = useState(false);

  // Don't show if already installed or not installable
  if (isStandalone || !isInstallable || !showPrompt) {
    return null;
  }

  const handleInstallClick = async () => {
    trackEvent('pwa_prompt_clicked', { platform, source: 'banner' });

    if (platform === 'ios') {
      setShowIOSInstructions(true);
    } else {
      await promptInstall();
    }
  };

  const handleDismiss = () => {
    dismissPrompt();
  };

  const benefits = [
    { icon: Zap, text: 'Instant loading' },
    { icon: Smartphone, text: 'Works offline' },
    { icon: Download, text: 'Save to home' },
  ];

  return (
    <>
      <AnimatePresence>
        {showPrompt && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:w-96"
          >
            <Card className="relative overflow-hidden border-primary/20 bg-card shadow-xl">
              {/* Background gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
              
              {/* Content */}
              <div className="relative p-4">
                {/* Close button */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-2 h-6 w-6"
                  onClick={handleDismiss}
                >
                  <X className="h-4 w-4" />
                </Button>

                {/* Header */}
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
                    <Download className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">Install Apply AI</h3>
                    <p className="text-xs text-muted-foreground">
                      Get the full app experience
                    </p>
                  </div>
                </div>

                {/* Benefits */}
                <div className="mb-4 flex flex-wrap gap-3">
                  {benefits.map((benefit, index) => {
                    const Icon = benefit.icon;
                    return (
                      <div
                        key={index}
                        className="flex items-center gap-1.5 text-xs text-muted-foreground"
                      >
                        <Icon className="h-3.5 w-3.5 text-primary" />
                        <span>{benefit.text}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    onClick={handleInstallClick}
                    className="flex-1"
                    size="sm"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Install Now
                  </Button>
                  <Button
                    onClick={handleDismiss}
                    variant="outline"
                    size="sm"
                  >
                    Maybe Later
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* iOS Instructions Dialog */}
      <IOSInstallInstructions
        open={showIOSInstructions}
        onOpenChange={setShowIOSInstructions}
      />
    </>
  );
};
