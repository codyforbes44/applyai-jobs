import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Loader2, Mail, Smartphone } from 'lucide-react';

interface MFAVerificationStepProps {
  applicationId: string;
  email: string;
  phone: string;
  onVerified: () => void;
}

export default function MFAVerificationStep({
  applicationId,
  email,
  phone,
  onVerified
}: MFAVerificationStepProps) {
  const [method, setMethod] = useState<'email' | 'sms'>('email');
  const [code, setCode] = useState('');
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const sendVerificationCode = async () => {
    try {
      setSendingCode(true);
      
      const { data, error } = await supabase.functions.invoke('send-mfa-verification', {
        body: {
          email: method === 'email' ? email : null,
          phone: method === 'sms' ? phone : null,
          method,
          applicationId
        }
      });

      if (error) throw error;

      setVerificationId(data.verificationId);
      setExpiresAt(data.expiresAt);
      
      // Show dev code in development
      if (data.devCode) {
        toast.info(`Development Mode - Code: ${data.devCode}`, { duration: 10000 });
      }
      
      toast.success(`Verification code sent to your ${method === 'email' ? 'email' : 'phone'}`);
    } catch (error: any) {
      console.error('Error sending verification:', error);
      toast.error(error.message || 'Failed to send verification code');
    } finally {
      setSendingCode(false);
    }
  };

  useEffect(() => {
    // Send initial code when component mounts
    sendVerificationCode();
  }, []);

  const handleVerify = async () => {
    if (code.length !== 6) {
      toast.error('Please enter a 6-digit code');
      return;
    }

    try {
      setLoading(true);
      setAttempts(prev => prev + 1);

      const { data, error } = await supabase.functions.invoke('verify-mfa-code', {
        body: {
          applicationId,
          code
        }
      });

      if (error) throw error;

      if (data.verified) {
        toast.success('Verification successful!');
        onVerified();
      } else {
        toast.error(data.message || 'Invalid verification code');
        
        if (attempts >= 2) {
          toast.info('Tip: You can request a new code by clicking "Resend Code"');
        }
      }
    } catch (error: any) {
      console.error('Error verifying code:', error);
      toast.error(error.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setCode('');
    setAttempts(0);
    await sendVerificationCode();
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-lg mb-2">Verify Your Identity</h3>
        <p className="text-sm text-muted-foreground">
          For security purposes, we need to verify your identity. Choose how you'd like to receive your verification code.
        </p>
      </div>

      <RadioGroup value={method} onValueChange={(value) => setMethod(value as 'email' | 'sms')}>
        <div className="flex items-center space-x-2 p-4 border rounded-lg">
          <RadioGroupItem value="email" id="email" />
          <Label htmlFor="email" className="flex items-center gap-2 cursor-pointer flex-1">
            <Mail className="h-4 w-4" />
            <div>
              <div className="font-medium">Email</div>
              <div className="text-sm text-muted-foreground">{email}</div>
            </div>
          </Label>
        </div>

        <div className="flex items-center space-x-2 p-4 border rounded-lg opacity-50">
          <RadioGroupItem value="sms" id="sms" disabled />
          <Label htmlFor="sms" className="flex items-center gap-2 cursor-not-allowed flex-1">
            <Smartphone className="h-4 w-4" />
            <div>
              <div className="font-medium">SMS (Coming Soon)</div>
              <div className="text-sm text-muted-foreground">{phone}</div>
            </div>
          </Label>
        </div>
      </RadioGroup>

      <div className="space-y-2">
        <Label htmlFor="code">Verification Code</Label>
        <Input
          id="code"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          placeholder="Enter 6-digit code"
          maxLength={6}
          className="text-center text-2xl tracking-widest"
        />
        {expiresAt && (
          <p className="text-xs text-muted-foreground">
            Code expires in 10 minutes
          </p>
        )}
      </div>

      <div className="flex gap-2">
        <Button
          onClick={handleVerify}
          disabled={loading || code.length !== 6}
          className="flex-1"
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Verify Code
        </Button>
        
        <Button
          onClick={handleResend}
          disabled={sendingCode}
          variant="outline"
        >
          {sendingCode ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            'Resend Code'
          )}
        </Button>
      </div>

      {attempts > 0 && (
        <p className="text-xs text-muted-foreground text-center">
          Verification attempts: {attempts} of 5
        </p>
      )}
    </div>
  );
}
