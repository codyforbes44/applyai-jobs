import { useState, useCallback } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Mic, Zap, Info } from 'lucide-react';
import { VoiceAgentWidget } from '@/components/voice/VoiceAgentWidget';
import { SecureInterviewWizard } from './SecureInterviewWizard';
import { CaptchaVerification } from '@/components/security/CaptchaVerification';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface InterviewLauncherProps {
  isOpen: boolean;
  onClose: () => void;
  jobId: string;
  jobTitle: string;
  company: string;
  mode: 'instant' | 'scheduled';
  jobDescription?: string;
  jobRequirements?: string[];
  jobBenefits?: string[];
}

export const InterviewLauncher = ({
  isOpen,
  onClose,
  jobId,
  jobTitle,
  company,
  mode,
  jobDescription,
  jobRequirements,
  jobBenefits
}: InterviewLauncherProps) => {
  const { user } = useAuth();
  const [step, setStep] = useState<'intro' | 'captcha' | 'interview'>('intro');
  const [error, setError] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);

  const handleStartInterview = () => {
    setError(null);
    // If user is already authenticated, skip captcha
    if (user) {
      setStep('interview');
    } else {
      setStep('captcha');
    }
  };

  const handleCaptchaVerified = (token: string) => {
    setCaptchaToken(token);
    toast.success('Verification complete! Starting interview...');
    setStep('interview');
  };

  const handleCaptchaError = (errorMessage: string) => {
    setError(errorMessage);
    toast.error('Verification failed. Please try again.');
  };

  const handleConversationId = useCallback((convId: string) => {
    console.log('Interview conversation ID received:', convId);
    setConversationId(convId);
  }, []);

  const handleInterviewComplete = useCallback(async () => {
    setError(null);
    
    // Application record and ATS handoff will be handled by the ElevenLabs webhook
    // using candidate data collected during the voice interview
    console.log('Interview completed. Conversation ID:', conversationId);
    toast.success('Interview completed! Your responses have been submitted to the employer.');
    
    onClose();
    setStep('intro');
    setCaptchaToken(null);
    setConversationId(null);
  }, [conversationId, onClose]);

  const handleInterviewError = (errorMessage: string) => {
    setError(errorMessage);
    setStep('intro');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        {step === 'intro' ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-2">
                <Mic className="h-6 w-6 text-primary" />
                AI Voice Interview
              </DialogTitle>
              <DialogDescription className="text-base">
                {jobTitle} at {company}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {/* Error Display */}
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Mode Badge */}
              <Alert className={mode === 'instant' ? 'border-primary bg-primary/5' : 'border-secondary bg-secondary/5'}>
                <div className="flex items-start gap-2">
                  {mode === 'instant' ? (
                    <Zap className="h-5 w-5 text-primary mt-0.5" />
                  ) : (
                    <Shield className="h-5 w-5 text-secondary mt-0.5" />
                  )}
                  <div>
                    <p className="font-medium">
                      {mode === 'instant' ? 'Instant Interview' : 'Secure Interview Process'}
                    </p>
                    <AlertDescription className="text-sm">
                      {mode === 'instant' 
                        ? 'Start your interview immediately with our AI agent'
                        : 'Complete this interview with identity verification and security protocols'
                      }
                    </AlertDescription>
                  </div>
                </div>
              </Alert>

              {/* Interview Details */}
              <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                <h4 className="font-semibold flex items-center gap-2">
                  <Info className="h-4 w-4" />
                  What to Expect
                </h4>
                <ul className="text-sm space-y-2 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>20-30 minute voice conversation with AI interviewer</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>Questions tailored to the {jobTitle} role</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>Natural conversation - speak authentically</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>After your interview is complete, your responses will be shared with the employer</span>
                  </li>
                </ul>
              </div>

              {/* Tips */}
              <div className="bg-accent/30 rounded-lg p-4 space-y-2">
                <p className="text-sm font-medium">💡 Interview Tips</p>
                <ul className="text-xs space-y-1 text-muted-foreground">
                  <li>• Find a quiet space with good internet connection</li>
                  <li>• Speak clearly and take your time</li>
                  <li>• Be honest about your skills and experience</li>
                  <li>• Ask questions if something isn't clear</li>
                </ul>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleStartInterview} className="flex-1 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90">
                <Mic className="h-4 w-4 mr-2" />
                Start Interview
              </Button>
            </div>
          </>
        ) : step === 'captcha' ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-2">
                <Shield className="h-6 w-6 text-primary" />
                Security Verification
              </DialogTitle>
              <DialogDescription className="text-base">
                Complete this quick verification to start your interview for {jobTitle} at {company}
              </DialogDescription>
            </DialogHeader>

            <div className="py-6 space-y-4">
              <p className="text-sm text-muted-foreground text-center">
                This verification helps us prevent fraudulent activity and ensures a secure interview experience.
              </p>
              
              <CaptchaVerification
                onVerify={handleCaptchaVerified}
                onError={handleCaptchaError}
              />

              <div className="flex justify-center pt-4">
                <Button variant="ghost" onClick={() => setStep('intro')}>
                  Go Back
                </Button>
              </div>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Voice Interview Active</DialogTitle>
              <DialogDescription>
                Interview for {jobTitle} at {company}
              </DialogDescription>
            </DialogHeader>
            
            {mode === 'instant' ? (
              <div className="p-4">
                <VoiceAgentWidget
                  agentId="agent_3001k1v7zbqdf80txwzf51e209rm"
                  jobContext={{
                    jobId,
                    jobTitle,
                    company,
                    description: jobDescription || '',
                    requirements: jobRequirements || [],
                    benefits: jobBenefits || []
                  }}
                  onEnd={handleInterviewComplete}
                  onConversationId={handleConversationId}
                />
              </div>
            ) : (
              <div className="p-4">
                <SecureInterviewWizard
                  jobId={jobId}
                  jobTitle={jobTitle}
                  company={company}
                  jobDescription={jobDescription}
                  jobRequirements={jobRequirements}
                  jobBenefits={jobBenefits}
                  onComplete={handleInterviewComplete}
                />
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
