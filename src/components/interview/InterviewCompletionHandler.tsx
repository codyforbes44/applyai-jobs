import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { handoffToATSPartner } from '@/utils/atsPartnerHandoff';
import { Loader2 } from 'lucide-react';

interface InterviewCompletionHandlerProps {
  interviewId: string;
  applicationId: string;
  jobId: string;
  candidateData: {
    name: string;
    email: string;
    phone?: string;
  };
  onHandoffComplete?: (redirectUrl: string) => void;
  autoRedirect?: boolean;
}

/**
 * Component that handles the ATS partner handoff after interview completion
 * Automatically initiates the handoff process and optionally redirects to partner URL
 */
export const InterviewCompletionHandler = ({
  interviewId,
  applicationId,
  jobId,
  candidateData,
  onHandoffComplete,
  autoRedirect = true
}: InterviewCompletionHandlerProps) => {
  const [processing, setProcessing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    handleATSHandoff();
  }, []);

  const handleATSHandoff = async () => {
    try {
      console.log('Initiating ATS partner handoff...', {
        interviewId,
        applicationId,
        jobId
      });

      const response = await handoffToATSPartner({
        interview_id: interviewId,
        application_id: applicationId,
        job_id: jobId,
        candidate_data: candidateData,
        interview_completed_at: new Date().toISOString()
      });

      console.log('ATS handoff successful:', response);

      toast({
        title: "Interview Complete!",
        description: "Your responses have been submitted successfully.",
      });

      if (onHandoffComplete) {
        onHandoffComplete(response.redirect_url);
      }

      if (autoRedirect) {
        // Redirect to our internal handoff page which explains next steps
        setTimeout(() => {
          navigate(response.redirect_url.replace(window.location.origin, ''));
        }, 1500);
      }

      setProcessing(false);
    } catch (err) {
      console.error('ATS handoff failed:', err);
      setError(err instanceof Error ? err.message : 'Failed to complete handoff');
      
      toast({
        title: "Handoff Issue",
        description: "Your interview is complete, but there was an issue with the next steps. We'll contact you via email.",
        variant: "destructive"
      });

      // Even if handoff fails, redirect to a fallback page
      setTimeout(() => {
        navigate('/interview/complete');
      }, 3000);

      setProcessing(false);
    }
  };

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-destructive mb-4">{error}</p>
        <p className="text-sm text-muted-foreground">
          Don't worry - your interview was saved. We'll follow up via email.
        </p>
      </div>
    );
  }

  if (processing) {
    return (
      <div className="text-center py-8">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
        <p className="text-muted-foreground">Processing your interview completion...</p>
      </div>
    );
  }

  return null;
};
