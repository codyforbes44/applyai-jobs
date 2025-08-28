import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useServiceWorker } from '@/hooks/useServiceWorker';

export const UpdatePrompt: React.FC = () => {
  const { showReload, skipWaiting } = useServiceWorker();
  const [dismissed, setDismissed] = React.useState(false);

  const handleUpdate = () => {
    skipWaiting();
  };

  const handleDismiss = () => {
    setDismissed(true);
  };

  if (!showReload || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="fixed bottom-4 right-4 z-50 max-w-sm"
      >
        <Card className="border-primary/20 bg-background/95 backdrop-blur-sm shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-full bg-primary/10">
                  <Download className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-sm">Update Available</CardTitle>
                  <CardDescription className="text-xs">
                    A new version of Apply AI is ready
                  </CardDescription>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDismiss}
                className="h-6 w-6 p-0 hover:bg-destructive/10"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="pt-0">
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">
                Get the latest features and improvements. The update will be applied instantly.
              </p>
              
              <div className="flex space-x-2">
                <Button
                  onClick={handleUpdate}
                  size="sm"
                  className="flex-1"
                >
                  <Download className="h-3 w-3 mr-1" />
                  Update Now
                </Button>
                
                <Button
                  onClick={handleDismiss}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  Later
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
};

export default UpdatePrompt;