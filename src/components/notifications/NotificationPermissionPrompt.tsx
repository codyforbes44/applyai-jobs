import { useState, useEffect } from 'react';
import { Bell, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useNotifications } from '@/hooks/useNotifications';
import { trackEvent } from '@/utils/analytics';

export function NotificationPermissionPrompt() {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const { permission, isSupported, isSubscribed, subscribe } = useNotifications();

  useEffect(() => {
    // Don't show if not supported, already subscribed, or dismissed
    if (!isSupported || isSubscribed || dismissed) return;

    // Don't show if permission already denied
    if (permission === 'denied') return;

    // Check if user has dismissed before
    const dismissCount = parseInt(localStorage.getItem('notification_prompt_dismissed') || '0');
    const lastDismissed = localStorage.getItem('notification_prompt_last_dismissed');
    
    if (dismissCount >= 3) return; // Stop after 3 dismissals

    // If dismissed within last 7 days, don't show
    if (lastDismissed) {
      const daysSinceDismiss = (Date.now() - parseInt(lastDismissed)) / (1000 * 60 * 60 * 24);
      if (daysSinceDismiss < 7) return;
    }

    // Show prompt after 30 seconds of page load (after user engagement)
    const timer = setTimeout(() => {
      setShow(true);
      trackEvent('notification_prompt_shown', {
        permission,
        dismissCount,
      });
    }, 30000);

    return () => clearTimeout(timer);
  }, [isSupported, isSubscribed, permission, dismissed]);

  const handleEnable = async () => {
    const success = await subscribe();
    if (success) {
      setShow(false);
      trackEvent('notification_prompt_accepted');
    }
  };

  const handleDismiss = () => {
    const dismissCount = parseInt(localStorage.getItem('notification_prompt_dismissed') || '0');
    localStorage.setItem('notification_prompt_dismissed', (dismissCount + 1).toString());
    localStorage.setItem('notification_prompt_last_dismissed', Date.now().toString());
    
    setShow(false);
    setDismissed(true);
    
    trackEvent('notification_prompt_dismissed', {
      dismissCount: dismissCount + 1,
    });
  };

  if (!isSupported || permission === 'granted') return null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-50"
        >
          <div className="bg-card border border-border rounded-lg shadow-lg p-4">
            <button
              onClick={handleDismiss}
              className="absolute top-2 right-2 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-start gap-3 pr-6">
              <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <Bell className="h-5 w-5 text-primary" />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground mb-1">
                  Enable Notifications
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Get notified about job matches, application updates, and interview reminders.
                </p>

                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleEnable}
                    size="sm"
                    className="flex-1"
                  >
                    <Bell className="h-4 w-4 mr-2" />
                    Enable
                  </Button>
                  <Button
                    onClick={handleDismiss}
                    variant="ghost"
                    size="sm"
                    className="flex-1"
                  >
                    Maybe Later
                  </Button>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-border">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <span>⚡</span>
                  <span>Instant alerts</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <span>🔔</span>
                  <span>Stay updated</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <span>🎯</span>
                  <span>Never miss opportunities</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
