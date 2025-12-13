import { useState, useCallback } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Mic, Zap, Info } from 'lucide-react';
import { VoiceAgentWidget } from '@/components/voice/VoiceAgentWidget';
import { SecureInterviewWizard } from './SecureInterviewWizard';
import { LightTouchRegistration } from './LightTouchRegistration';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { handoffToATSPartner } from '@/utils/atsPartnerHandoff';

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
  const [step, setStep] = useState<'intro' | 'collect-info' | 'interview'>('intro');
  const [error, setError] = useState<string | null>(null);
  const [candidateInfo, setCandidateInfo] = useState<{ name: string; email: string; phone?: string } | null>(null);
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);

  const handleStartInterview = () => {
    setError(null);
    // If user is already authenticated, skip data collection
    if (user) {
      setStep('interview');
    } else {
      setStep('collect-info');
    }
  };

  const handleLightTouchSubmit = async (data: { name: string; email: string; phone?: string }) => {
    setCandidateInfo(data);
    
    // Create anonymous application record for tracking
    try {
      const { data: appData, error: appError } = await supabase
        .from('applications')
        .insert({
          job_id: jobId,
          name: data.name,
          email: data.email,
          phone: data.phone,
          is_anonymous: true,
          status: 'pending',
        })
        .select('id')
        .single();

      if (appError) {
        console.error('Failed to create application record:', appError);
        toast.error('Failed to start interview. Please try again.');
        throw new Error('Failed to create application record');
      }

      setApplicationId(appData.id);
      toast.success('Interview session created! Starting interview...');
      setStep('interview');
    } catch (err) {
      throw err;
    }
  };

  const handleConversationId = useCallback((convId: string) => {
    console.log('Interview conversation ID received:', convId);
    setConversationId(convId);
  }, []);

  const handleInterviewComplete = useCallback(async () => {
    setError(null);
    
    const candidate = candidateInfo || (user ? { 
      name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Unknown',
      email: user.email || '',
      phone: user.user_metadata?.phone
    } : null);

    // Only process if we have an application and candidate info
    if (applicationId && candidate) {
      try {
        // Update application status
        await supabase
          .from('applications')
          .update({ 
            status: 'interview_completed',
            updated_at: new Date().toISOString()
          })
          .eq('id', applicationId);

        // Create interview session record
        const { data: sessionData, error: sessionError } = await supabase
          .from('interview_sessions')
          .insert({
            application_id: applicationId,
            job_id: jobId,
            status: 'completed',
            completed_at: new Date().toISOString(),
            started_at: new Date().toISOString(), // Approximate
          })
          .select('id')
          .single();

        if (sessionError) {
          console.error('Failed to create interview session:', sessionError);
        }

        // Trigger ATS partner handoff
        if (sessionData?.id) {
          try {
            await handoffToATSPartner({
              interview_id: sessionData.id,
              application_id: applicationId,
              job_id: jobId,
              candidate_data: candidate,
              interview_completed_at: new Date().toISOString(),
            });
            console.log('ATS partner handoff triggered successfully');
          } catch (handoffError) {
            console.error('ATS handoff failed (non-blocking):', handoffError);
            // Don't block completion on handoff failure
          }
        }

        toast.success('Interview completed! Your responses have been submitted.');
      } catch (err) {
        console.error('Error updating interview status:', err);
        toast.error('Interview recorded, but there was an issue updating status.');
      }
    }
    
    onClose();
    setStep('intro');
    setApplicationId(null);
    setConversationId(null);
    setCandidateInfo(null);
  }, [applicationId, candidateInfo, user, jobId, onClose]);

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
        ) : step === 'collect-info' ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-2">
                <Shield className="h-6 w-6 text-primary" />
                Secure Interview Session
              </DialogTitle>
              <DialogDescription className="text-base">
                {jobTitle} at {company}
              </DialogDescription>
            </DialogHeader>

            <div className="py-4">
              <LightTouchRegistration
                onSubmit={handleLightTouchSubmit}
                onCancel={() => setStep('intro')}
                jobTitle={jobTitle}
                company={company}
              />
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
