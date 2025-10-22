import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import JobDetailsStep from './JobDetailsStep';
import MFAVerificationStep from './MFAVerificationStep';
import SecurityAcknowledgmentStep from './SecurityAcknowledgmentStep';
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
  company 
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

  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;

  const handleJobDetailsSubmit = async (details: JobDetails) => {
    try {
      // Create application in database
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error('Please sign in to continue');
        return;
      }

      const { data: application, error } = await supabase
        .from('applications')
        .insert({
          job_id: jobId,
          name: details.fullName,
          email: details.email,
          phone: details.phone,
          status: 'pending_mfa',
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
      setCurrentStep(2);
      toast.success('Application details saved');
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
      toast.success('Application submitted successfully!');
      
      // Close after a brief delay
      setTimeout(() => {
        onClose();
        resetWizard();
      }, 2000);
    } catch (error) {
      console.error('Error completing application:', error);
      toast.error('Failed to submit application');
    }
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

  const stepTitles = [
    'Job Application Details',
    'Identity Verification',
    'Security Acknowledgment',
    'Complete'
  ];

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

          {currentStep === 2 && applicationId && (
            <MFAVerificationStep
              applicationId={applicationId}
              email={jobDetails.email}
              phone={jobDetails.phone}
              onVerified={handleMfaVerified}
            />
          )}

          {currentStep === 3 && applicationId && (
            <SecurityAcknowledgmentStep
              applicationId={applicationId}
              onComplete={handleSecurityComplete}
            />
          )}

          {currentStep === 4 && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Application Submitted!</h3>
              <p className="text-muted-foreground">
                Your application has been successfully submitted and will be reviewed shortly.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
