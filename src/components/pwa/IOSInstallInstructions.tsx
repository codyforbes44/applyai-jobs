import { Share, Plus, Check } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { trackEvent } from '@/utils/analytics';

interface IOSInstallInstructionsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const IOSInstallInstructions = ({
  open,
  onOpenChange,
}: IOSInstallInstructionsProps) => {
  const handleClose = () => {
    onOpenChange(false);
    trackEvent('pwa_ios_instructions_closed', {});
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Install on iPhone/iPad</DialogTitle>
          <DialogDescription>
            Follow these steps to add Apply AI to your home screen
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Step 1 */}
          <div className="flex gap-4">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              1
            </div>
            <div className="flex-1 space-y-2">
              <p className="font-medium text-foreground">
                Tap the Share button
              </p>
              <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/50 p-3">
                <Share className="h-6 w-6 text-primary" />
                <span className="text-sm text-muted-foreground">
                  Located at the bottom (Safari) or top of your browser
                </span>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex gap-4">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              2
            </div>
            <div className="flex-1 space-y-2">
              <p className="font-medium text-foreground">
                Find "Add to Home Screen"
              </p>
              <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/50 p-3">
                <Plus className="h-6 w-6 text-primary" />
                <span className="text-sm text-muted-foreground">
                  Scroll down in the menu and tap this option
                </span>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex gap-4">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              3
            </div>
            <div className="flex-1 space-y-2">
              <p className="font-medium text-foreground">
                Tap "Add" to confirm
              </p>
              <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/50 p-3">
                <Check className="h-6 w-6 text-primary" />
                <span className="text-sm text-muted-foreground">
                  The app will appear on your home screen
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Success message */}
        <div className="rounded-lg border border-success/20 bg-success/5 p-4">
          <p className="text-center text-sm text-foreground">
            <span className="font-semibold">That's it!</span> You can now access Apply AI
            instantly from your home screen, just like a native app.
          </p>
        </div>

        <Button onClick={handleClose} className="w-full">
          Got It
        </Button>
      </DialogContent>
    </Dialog>
  );
};
