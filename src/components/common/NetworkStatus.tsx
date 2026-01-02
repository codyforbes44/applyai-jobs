import React, { useState, useEffect } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { WifiOff, Wifi, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface NetworkStatusProps {
  showWhenOnline?: boolean;
  autoHide?: boolean;
  autoHideDelay?: number;
}

export const NetworkStatus: React.FC<NetworkStatusProps> = ({
  showWhenOnline = false,
  autoHide = true,
  autoHideDelay = 3000
}) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showStatus, setShowStatus] = useState(false);
  const [justReconnected, setJustReconnected] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setJustReconnected(true);
      setShowStatus(true);

      if (autoHide) {
        setTimeout(() => {
          setShowStatus(false);
          setJustReconnected(false);
        }, autoHideDelay);
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowStatus(true);
      setJustReconnected(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Show status initially if offline
    if (!navigator.onLine) {
      setShowStatus(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [autoHide, autoHideDelay]);

  const handleRetry = () => {
    window.location.reload();
  };

  const shouldShow = showStatus && (!isOnline || (isOnline && (showWhenOnline || justReconnected)));

  if (!shouldShow) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -100, opacity: 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="fixed top-0 left-0 right-0 z-50 p-3 sm:p-4 pt-safe"
      >
        <Alert 
          className={`mx-auto w-full max-w-[95vw] sm:max-w-md ${
            isOnline 
              ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950' 
              : 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
            <div className="flex items-center space-x-2">
              {isOnline ? (
                <Wifi className="h-4 w-4 flex-shrink-0 text-green-600 dark:text-green-400" />
              ) : (
                <WifiOff className="h-4 w-4 flex-shrink-0 text-red-600 dark:text-red-400" />
              )}
              
              <AlertDescription className={`text-sm ${
                isOnline 
                  ? 'text-green-800 dark:text-green-200' 
                  : 'text-red-800 dark:text-red-200'
              }`}>
                {isOnline ? (
                  justReconnected ? 'Back online! Connection restored.' : 'You are online'
                ) : (
                  'No internet. Some features may be limited.'
                )}
              </AlertDescription>
            </div>

            {!isOnline && (
              <Button
                size="sm"
                variant="outline"
                onClick={handleRetry}
                className="w-full sm:w-auto sm:ml-2 min-h-[44px] sm:min-h-0 border-red-300 text-red-700 hover:bg-red-100 dark:border-red-700 dark:text-red-300 dark:hover:bg-red-900"
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Retry
              </Button>
            )}
          </div>
        </Alert>
      </motion.div>
    </AnimatePresence>
  );
};

export default NetworkStatus;