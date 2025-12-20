import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { CaptchaVerification } from '@/components/security/CaptchaVerification';
import { useDeviceType } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { Mail } from 'lucide-react';

interface PasswordResetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialEmail?: string;
}

export function PasswordResetDialog({ 
  open, 
  onOpenChange, 
  initialEmail = '' 
}: PasswordResetDialogProps) {
  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const { toast } = useToast();
  const deviceType = useDeviceType();

  const isMobile = deviceType === 'mobile';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!email) {
        toast({
          title: "Email required",
          description: "Please enter your email address.",
          variant: "destructive",
        });
        return;
      }

      if (!captchaToken) {
        toast({
          title: "Verification Required",
          description: "Please complete the CAPTCHA verification.",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth?reset=true`,
      });

      if (error) throw error;

      toast({
        title: "Password reset sent",
        description: "Check your email for password reset instructions.",
      });
      
      onOpenChange(false);
      setCaptchaToken(null);
    } catch (error: any) {
      console.error('Password reset error:', error);
      toast({
        title: "Reset failed",
        description: error.message || "Failed to send password reset email.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setCaptchaToken(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className={cn(
          "sm:max-w-md",
          isMobile && "h-full max-h-screen w-full max-w-full rounded-none sm:rounded-lg sm:h-auto pb-safe"
        )}
      >
        <DialogHeader>
          <DialogTitle className="text-xl">Reset Password</DialogTitle>
          <DialogDescription>
            Enter your email address and we'll send you a link to reset your password.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="reset-email" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Email Address
            </Label>
            <Input
              id="reset-email"
              type="email"
              inputMode="email"
              autoCapitalize="off"
              autoCorrect="off"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={cn(
                "transition-all",
                isMobile && "min-h-[48px] text-base"
              )}
              required
              disabled={loading}
            />
          </div>
          
          {/* CAPTCHA Verification */}
          <div className="pt-2">
            <CaptchaVerification
              onVerify={(token) => setCaptchaToken(token)}
              onError={(error) => {
                console.error('CAPTCHA error:', error);
                toast({
                  title: "Verification Error",
                  description: "Failed to load CAPTCHA. Please refresh the page.",
                  variant: "destructive",
                });
              }}
            />
          </div>
          
          <div className={cn(
            "flex gap-3 pt-2",
            isMobile && "flex-col-reverse"
          )}>
            <Button
              type="button"
              variant="outline"
              className={cn(
                "flex-1",
                isMobile && "min-h-[48px]"
              )}
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className={cn(
                "flex-1",
                isMobile && "min-h-[48px]"
              )}
              disabled={loading || !captchaToken}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
