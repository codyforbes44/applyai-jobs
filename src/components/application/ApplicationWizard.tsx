import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import JobDetailsStep from './JobDetailsStep';
import MFAVerificationStep from './MFAVerificationStep';
import SecurityAcknowledgmentStep from './SecurityAcknowledgmentStep';
import { VoiceInterviewAgent } from '@/components/voice/VoiceInterviewAgent';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { createComponentLogger } from '@/utils/logger';

const logger = createComponentLogger('ApplicationWizard');

interface ApplicationWizardProps {
  isOpen: boolean;
  onClose: () => void;
  jobId: string;
  jobTitle: string;
  company: string;
  mode?: 'quick' | 'secure';
}

interface JobDetails {
  companyName: string;
  jobTitle: string;
  adSource: string;
  referenceNumber: string;
  fullName: string;
  email: string;
  phone: string;
}

export default function ApplicationWizard({ 
  isOpen, 
  onClose, 
  jobId, 
  jobTitle, 
  company,
  mode = 'secure'
}: ApplicationWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [jobDetails, setJobDetails] = useState<JobDetails>({
    companyName: company,
    jobTitle: jobTitle,
    adSource: '',
    referenceNumber: '',
    fullName: '',
    email: '',
    phone: ''
  });
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [mfaVerified, setMfaVerified] = useState(false);
  const [securityAcknowledged, setSecurityAcknowledged] = useState(false);

  const isQuickMode = mode === 'quick';
  const totalSteps = isQuickMode ? 2 : 4;
  const progress = (currentStep / totalSteps) * 100;

  const handleJobDetailsSubmit = async (details: JobDetails) => {
    try {
      // Check if user is authenticated
      const { data: { user } } = await supabase.auth.getUser();
      
      // Get or create anonymous user session if not authenticated
      let anonymousUserId: string | null = null;
      if (!user) {
        const anonymousSessionId = localStorage.getItem('anonymous_session_id');
        const { data: anonymousData, error: anonymousError } = await supabase.functions.invoke(
          'manage-anonymous-user',
          {
            body: {
              sessionId: anonymousSessionId,
              interactionData: {
                type: 'job_application_start',
                pageUrl: window.location.href,
                data: { jobId, jobTitle }
              }
            }
          }
        );

        if (anonymousError || !anonymousData?.success) {
          logger.error('Failed to create anonymous session', { error: anonymousError });
          toast.error('Failed to initialize application session');
          return;
        }

        anonymousUserId = anonymousData.anonymousUserId;
        localStorage.setItem('anonymous_session_id', anonymousData.sessionId);
      }

      const { data: application, error } = await supabase
        .from('applications')
        .insert({
          job_id: jobId,
          user_id: user?.id || null,
          anonymous_user_id: anonymousUserId,
          name: details.fullName,
          email: details.email,
          phone: details.phone,
          status: isQuickMode ? 'quick_apply' : 'pending_mfa',
          company_from_applicant: details.companyName,
          job_title_from_applicant: details.jobTitle,
          ad_source: details.adSource,
          reference_number: details.referenceNumber || null
        })
        .select()
        .single();

      if (error) throw error;

      setApplicationId(application.id);
      setJobDetails(details);
      
      // In quick mode, skip to interview (step 2 = final step)
      // In secure mode, go to MFA verification (step 2 of 4)
      setCurrentStep(2);
      
      // Show encouragement to register if anonymous
      if (!user) {
        toast.success('Application details saved', {
          description: 'Create a free account after your interview to track this application!'
        });
      } else {
        toast.success('Application details saved');
      }
    } catch (error) {
      logger.error('Error creating application', { error, jobId });
      toast.error('Failed to save application details');
    }
  };

  const handleMfaVerified = () => {
    setMfaVerified(true);
    setCurrentStep(3);
    toast.success('Identity verified');
  };

  const handleSecurityComplete = async () => {
    try {
      if (!applicationId) return;

      // Update application status to completed
      const { error } = await supabase
        .from('applications')
        .update({ 
          status: 'security_verified',
          submitted_at: new Date().toISOString()
        })
        .eq('id', applicationId);

      if (error) throw error;

      setSecurityAcknowledged(true);
      setCurrentStep(4);
      toast.success('Application submitted successfully!');
    } catch (error) {
      console.error('Error completing application:', error);
      toast.error('Failed to submit application');
    }
  };

  const handleInterviewComplete = () => {
    toast.success('Interview session completed!');
    setTimeout(() => {
      onClose();
      resetWizard();
    }, 2000);
  };

  const resetWizard = () => {
    setCurrentStep(1);
    setJobDetails({
      companyName: company,
      jobTitle: jobTitle,
      adSource: '',
      referenceNumber: '',
      fullName: '',
      email: '',
      phone: ''
    });
    setApplicationId(null);
    setMfaVerified(false);
    setSecurityAcknowledged(false);
  };

  const stepTitles = isQuickMode 
    ? ['Job Application Details', 'Voice Interview']
    : ['Job Application Details', 'Identity Verification', 'Security Acknowledgment', 'Complete'];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{stepTitles[currentStep - 1]}</DialogTitle>
          <div className="mt-4">
            <Progress value={progress} className="h-2" />
            <p className="text-sm text-muted-foreground mt-2">
              Step {currentStep} of {totalSteps}
            </p>
          </div>
        </DialogHeader>

        <div className="mt-6">
          {currentStep === 1 && (
            <JobDetailsStep
              initialData={jobDetails}
              onSubmit={handleJobDetailsSubmit}
            />
          )}

          {/* Quick mode: Step 2 = Interview */}
          {isQuickMode && currentStep === 2 && (
            <div className="space-y-6">
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2">Application Submitted!</h3>
                <p className="text-muted-foreground mb-6">
                  Your application has been successfully submitted. Start your voice interview below.
                </p>
              </div>
              
              <VoiceInterviewAgent
                jobId={jobId}
                jobTitle={jobTitle}
                companyName={company}
                mode="specific"
                onComplete={handleInterviewComplete}
              />
            </div>
          )}

          {/* Secure mode: Step 2 = MFA */}
          {!isQuickMode && currentStep === 2 && applicationId && (
            <MFAVerificationStep
              applicationId={applicationId}
              email={jobDetails.email}
              phone={jobDetails.phone}
              onVerified={handleMfaVerified}
            />
          )}

          {/* Secure mode: Step 3 = Security Acknowledgment */}
          {!isQuickMode && currentStep === 3 && applicationId && (
            <SecurityAcknowledgmentStep
              applicationId={applicationId}
              onComplete={handleSecurityComplete}
            />
          )}

          {/* Secure mode: Step 4 = Interview */}
          {!isQuickMode && currentStep === 4 && (
            <div className="space-y-6">
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2">Application Submitted!</h3>
                <p className="text-muted-foreground mb-6">
                  Your application has been successfully submitted. Complete your voice interview below.
                </p>
              </div>
              
              <VoiceInterviewAgent
                jobId={jobId}
                jobTitle={jobTitle}
                companyName={company}
                mode="specific"
                onComplete={handleInterviewComplete}
              />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
