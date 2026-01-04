import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Shield, CheckCircle2, Video, Lock, FileCheck } from 'lucide-react';
import MFAVerificationStep from '@/components/application/MFAVerificationStep';
import { VoiceAgentWidget, TranscriptMessage } from '@/components/voice/VoiceAgentWidget';
import { useSecureInterviewSession } from '@/hooks/useSecureInterviewSession';
import { toast } from 'sonner';

// Interview agent ID for job-specific interviews
const INTERVIEW_AGENT_ID = 'agent_3001k1v7zbqdf80txwzf51e209rm';

interface SecureInterviewWizardProps {
  jobId: string;
  jobTitle: string;
  company: string;
  jobDescription?: string;
  jobRequirements?: string[];
  jobBenefits?: string[];
  onComplete: () => void;
}

export const SecureInterviewWizard = ({
  jobId,
  jobTitle,
  company,
  jobDescription,
  jobRequirements,
  jobBenefits,
  onComplete,
}: SecureInterviewWizardProps) => {
  const { session, createSession, updateSessionStep, completeSession } = useSecureInterviewSession();
  const [candidateInfo, setCandidateInfo] = useState({
    email: '',
    name: '',
    phone: '',
  });
  const [interviewConversationId, setInterviewConversationId] = useState<string | null>(null);
  const [transcriptMessages, setTranscriptMessages] = useState<TranscriptMessage[]>([]);

  const handleConversationId = useCallback((convId: string) => {
    console.log('Secure interview conversation ID:', convId);
    setInterviewConversationId(convId);
  }, []);

  const handleTranscriptUpdate = useCallback((messages: TranscriptMessage[]) => {
    setTranscriptMessages(messages);
  }, []);

  const steps = [
    { id: 'intro', label: 'Introduction', icon: Shield },
    { id: 'mfa', label: 'MFA Verification', icon: Lock },
    { id: 'identity', label: 'Identity Check', icon: FileCheck },
    { id: 'interview', label: 'Interview', icon: Video },
    { id: 'complete', label: 'Complete', icon: CheckCircle2 },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === session.step);
  const progress = ((currentStepIndex + 1) / steps.length) * 100;

  const handleStartSession = async () => {
    if (!candidateInfo.email || !candidateInfo.name) {
      toast.error('Please provide your email and name');
      return;
    }

    try {
      await createSession({
        jobId,
        email: candidateInfo.email,
        name: candidateInfo.name,
        phone: candidateInfo.phone,
      });
    } catch (error) {
      console.error('Failed to start session:', error);
    }
  };

  const handleMFAVerified = async () => {
    try {
      await updateSessionStep('identity', {
        mfa_verified: true,
        mfa_verified_at: new Date().toISOString(),
        mfa_method: 'email',
      });
      toast.success('MFA verification complete');
    } catch (error) {
      console.error('MFA verification failed:', error);
    }
  };

  const handleIdentityVerified = async () => {
    try {
      await updateSessionStep('interview', {
        identity_verified: true,
        identity_verified_at: new Date().toISOString(),
        identity_verification_method: 'manual',
        interview_started_at: new Date().toISOString(),
      });
      toast.success('Identity verified - starting interview');
    } catch (error) {
      console.error('Identity verification failed:', error);
    }
  };

  const handleInterviewComplete = async () => {
    try {
      await completeSession(interviewConversationId || undefined, {
        jobId,
        candidateData: {
          name: candidateInfo.name,
          email: candidateInfo.email,
          phone: candidateInfo.phone || undefined,
        },
      });
      toast.success('Secure interview completed successfully');
    } catch (error) {
      console.error('Failed to complete interview:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Step {currentStepIndex + 1} of {steps.length}</span>
          <span className="font-medium">{steps[currentStepIndex]?.label}</span>
        </div>
        <Progress value={progress} className="h-2" />
        
        {/* Step Indicators */}
        <div className="flex items-center justify-between pt-2">
          {steps.map((step, index) => {
            const StepIcon = step.icon;
            const isComplete = index < currentStepIndex;
            const isCurrent = index === currentStepIndex;
            
            return (
              <div key={step.id} className="flex flex-col items-center gap-1">
                <div
                  className={`rounded-full p-2 ${
                    isComplete
                      ? 'bg-primary text-primary-foreground'
                      : isCurrent
                      ? 'bg-primary/20 text-primary'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  <StepIcon className="h-4 w-4" />
                </div>
                <span className="text-xs hidden sm:block">{step.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="min-h-[400px]">
        {session.step === 'intro' && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <Shield className="h-16 w-16 mx-auto text-primary" />
              <h2 className="text-2xl font-bold">Secure Interview Process</h2>
              <p className="text-muted-foreground">
                Multi-factor authentication and identity verification for enhanced security
              </p>
            </div>

            <div className="space-y-4 p-6 bg-muted/50 rounded-lg">
              <h3 className="font-semibold">Interview Details</h3>
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Position:</span> {jobTitle}</p>
                <p><span className="font-medium">Company:</span> {company}</p>
              </div>

              <div className="space-y-3 pt-4 border-t">
                <h4 className="font-medium text-sm">Security Features:</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
                    Multi-factor authentication via email
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
                    Identity verification and fraud detection
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
                    Encrypted session with audit logging
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
                    Session expires in 2 hours for security
                  </li>
                </ul>
              </div>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                placeholder="Full Name"
                value={candidateInfo.name}
                onChange={(e) => setCandidateInfo(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-2 border rounded-lg"
              />
              <input
                type="email"
                placeholder="Email Address"
                value={candidateInfo.email}
                onChange={(e) => setCandidateInfo(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-4 py-2 border rounded-lg"
              />
              <input
                type="tel"
                placeholder="Phone Number (Optional)"
                value={candidateInfo.phone}
                onChange={(e) => setCandidateInfo(prev => ({ ...prev, phone: e.target.value }))}
                className="w-full px-4 py-2 border rounded-lg"
              />
            </div>

            <Button
              onClick={handleStartSession}
              disabled={session.loading || !candidateInfo.email || !candidateInfo.name}
              className="w-full"
              size="lg"
            >
              Begin Secure Interview Process
            </Button>
          </div>
        )}

        {session.step === 'mfa' && session.sessionId && (
          <MFAVerificationStep
            applicationId={session.sessionId}
            email={candidateInfo.email}
            phone={candidateInfo.phone}
            onVerified={handleMFAVerified}
          />
        )}

        {session.step === 'identity' && (
          <div className="space-y-6 text-center">
            <div>
              <FileCheck className="h-16 w-16 mx-auto text-primary mb-4" />
              <h2 className="text-2xl font-bold mb-2">Identity Verification</h2>
              <p className="text-muted-foreground">
                Confirm your identity to proceed with the interview
              </p>
            </div>

            <div className="p-6 bg-muted/50 rounded-lg space-y-3 text-left">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                <span className="font-medium">MFA Verified</span>
              </div>
              <div className="text-sm text-muted-foreground pl-7">
                Email: {candidateInfo.email}
              </div>
              <div className="text-sm text-muted-foreground pl-7">
                Name: {candidateInfo.name}
              </div>
            </div>

            <div className="p-4 bg-primary/10 rounded-lg text-sm">
              <p className="text-primary font-medium mb-2">Security Check</p>
              <p className="text-muted-foreground">
                By proceeding, you confirm that all provided information is accurate and you consent to the secure interview process.
              </p>
            </div>

            <Button
              onClick={handleIdentityVerified}
              disabled={session.loading}
              className="w-full"
              size="lg"
            >
              Confirm Identity & Start Interview
            </Button>
          </div>
        )}

        {session.step === 'interview' && (
          <div className="space-y-4">
            <div className="text-center mb-4">
              <Video className="h-12 w-12 mx-auto text-primary mb-2" />
              <h2 className="text-xl font-bold">Interview in Progress</h2>
              <p className="text-sm text-muted-foreground">
                Speak clearly and answer honestly
              </p>
            </div>

            <VoiceAgentWidget
              agentId={INTERVIEW_AGENT_ID}
              jobContext={{
                jobId,
                jobTitle,
                company,
                description: jobDescription || '',
                requirements: jobRequirements || [],
                benefits: jobBenefits || [],
              }}
              onEnd={handleInterviewComplete}
              onConversationId={handleConversationId}
              onTranscriptUpdate={handleTranscriptUpdate}
              showTranscript={true}
              transcriptHeight="200px"
            />
          </div>
        )}

        {session.step === 'complete' && (
          <div className="text-center space-y-6 py-8">
            <CheckCircle2 className="h-20 w-20 mx-auto text-primary" />
            <div>
              <h2 className="text-2xl font-bold mb-2">Interview Complete!</h2>
              <p className="text-muted-foreground">
                Your secure interview has been successfully recorded
              </p>
            </div>

            <div className="p-6 bg-muted/50 rounded-lg space-y-3 text-left max-w-md mx-auto">
              <h3 className="font-semibold">What's Next?</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  Your responses will be analyzed by our AI
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  The hiring team will review your interview
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  You'll receive an email with next steps within 48 hours
                </li>
              </ul>
            </div>

            <Button onClick={onComplete} size="lg" className="w-full max-w-md">
              Return to Job Listings
            </Button>
          </div>
        )}
      </div>

      {session.error && (
        <div className="p-4 bg-destructive/10 border border-destructive rounded-lg">
          <p className="text-sm text-destructive">{session.error}</p>
        </div>
      )}
    </div>
  );
};
