import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Mic, Zap, Info } from 'lucide-react';
import { VoiceAgentWidget, TranscriptMessage } from '@/components/voice/VoiceAgentWidget';
import { SecureInterviewWizard } from './SecureInterviewWizard';
import { CaptchaVerification } from '@/components/security/CaptchaVerification';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import TranscriptDisplay from '@/components/voice/TranscriptDisplay';
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogFooter,
} from '@/components/ui/responsive-dialog';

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
  const [transcriptMessages, setTranscriptMessages] = useState<TranscriptMessage[]>([]);

  const handleTranscriptUpdate = useCallback((messages: TranscriptMessage[]) => {
    setTranscriptMessages(messages);
  }, []);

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
    setTranscriptMessages([]);
  }, [conversationId, onClose]);

  const handleInterviewError = (errorMessage: string) => {
    setError(errorMessage);
    setStep('intro');
    setTranscriptMessages([]);
  };

  return (
    <ResponsiveDialog open={isOpen} onOpenChange={onClose}>
      <ResponsiveDialogContent className="sm:max-w-[600px]">
        {step === 'intro' ? (
          <>
            <ResponsiveDialogHeader>
              <ResponsiveDialogTitle className="text-xl sm:text-2xl flex items-center gap-2">
                <Mic className="h-5 w-5 sm:h-6 sm:w-6 text-primary flex-shrink-0" />
                <span>AI Voice Interview</span>
              </ResponsiveDialogTitle>
              <ResponsiveDialogDescription className="text-sm sm:text-base">
                {jobTitle} at {company}
              </ResponsiveDialogDescription>
            </ResponsiveDialogHeader>

            <div className="space-y-3 sm:space-y-4 py-2 sm:py-4 px-1">
              {/* Error Display */}
              {error && (
                <Alert variant="destructive">
                  <AlertDescription className="text-sm">{error}</AlertDescription>
                </Alert>
              )}

              {/* Mode Badge */}
              <Alert className={mode === 'instant' ? 'border-primary bg-primary/5' : 'border-secondary bg-secondary/5'}>
                <div className="flex items-start gap-2">
                  {mode === 'instant' ? (
                    <Zap className="h-4 w-4 sm:h-5 sm:w-5 text-primary mt-0.5 flex-shrink-0" />
                  ) : (
                    <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-secondary mt-0.5 flex-shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="font-medium text-sm sm:text-base">
                      {mode === 'instant' ? 'Instant Interview' : 'Secure Interview Process'}
                    </p>
                    <AlertDescription className="text-xs sm:text-sm">
                      {mode === 'instant' 
                        ? 'Start your interview immediately with our AI agent'
                        : 'Complete this interview with identity verification and security protocols'
                      }
                    </AlertDescription>
                  </div>
                </div>
              </Alert>

              {/* Interview Details */}
              <div className="bg-muted/50 rounded-lg p-3 sm:p-4 space-y-2 sm:space-y-3">
                <h4 className="font-semibold text-sm sm:text-base flex items-center gap-2">
                  <Info className="h-4 w-4 flex-shrink-0" />
                  What to Expect
                </h4>
                <ul className="text-xs sm:text-sm space-y-1.5 sm:space-y-2 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    <span>20-30 minute voice conversation with AI interviewer</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    <span>Questions tailored to the {jobTitle} role</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    <span>Natural conversation - speak authentically</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    <span>After your interview is complete, your responses will be shared with the employer</span>
                  </li>
                </ul>
              </div>

              {/* Tips */}
              <div className="bg-accent/30 rounded-lg p-3 sm:p-4 space-y-1.5 sm:space-y-2">
                <p className="text-xs sm:text-sm font-medium">💡 Interview Tips</p>
                <ul className="text-xs space-y-1 text-muted-foreground">
                  <li>• Find a quiet space with good internet connection</li>
                  <li>• Speak clearly and take your time</li>
                  <li>• Be honest about your skills and experience</li>
                  <li>• Ask questions if something isn't clear</li>
                </ul>
              </div>
            </div>

            <ResponsiveDialogFooter className="flex-col-reverse sm:flex-row gap-2 sm:gap-3">
              <Button 
                variant="outline" 
                onClick={onClose} 
                className="w-full sm:flex-1 h-11 sm:h-10"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleStartInterview} 
                className="w-full sm:flex-1 h-11 sm:h-10 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
              >
                <Mic className="h-4 w-4 mr-2" />
                Start Interview
              </Button>
            </ResponsiveDialogFooter>
          </>
        ) : step === 'captcha' ? (
          <>
            <ResponsiveDialogHeader>
              <ResponsiveDialogTitle className="text-xl sm:text-2xl flex items-center gap-2">
                <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-primary flex-shrink-0" />
                <span>Security Verification</span>
              </ResponsiveDialogTitle>
              <ResponsiveDialogDescription className="text-sm sm:text-base">
                Complete this quick verification to start your interview for {jobTitle} at {company}
              </ResponsiveDialogDescription>
            </ResponsiveDialogHeader>

            <div className="py-4 sm:py-6 space-y-4 px-1">
              <p className="text-xs sm:text-sm text-muted-foreground text-center">
                This verification helps us prevent fraudulent activity and ensures a secure interview experience.
              </p>
              
              <CaptchaVerification
                onVerify={handleCaptchaVerified}
                onError={handleCaptchaError}
              />

              <div className="flex justify-center pt-4">
                <Button 
                  variant="ghost" 
                  onClick={() => setStep('intro')}
                  className="h-11 sm:h-10"
                >
                  Go Back
                </Button>
              </div>
            </div>
          </>
        ) : (
          <>
            <ResponsiveDialogHeader>
              <ResponsiveDialogTitle className="text-lg sm:text-xl">Voice Interview Active</ResponsiveDialogTitle>
              <ResponsiveDialogDescription className="text-sm">
                Interview for {jobTitle} at {company}
              </ResponsiveDialogDescription>
            </ResponsiveDialogHeader>
            
            {mode === 'instant' ? (
              <div className="p-2 sm:p-4 space-y-4">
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
                  onTranscriptUpdate={handleTranscriptUpdate}
                  showTranscript={true}
                  transcriptHeight="180px"
                />
              </div>
            ) : (
              <div className="p-2 sm:p-4">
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
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
};
