import { useState, useCallback } from 'react';

interface UseApplicationWizardProps {
  onComplete?: () => void;
}

interface ApplicationWizardState {
  isOpen: boolean;
  selectedJob: {
    id: string;
    title: string;
    company: string;
  } | null;
}

export const useApplicationWizard = ({ onComplete }: UseApplicationWizardProps = {}) => {
  const [wizardState, setWizardState] = useState<ApplicationWizardState>({
    isOpen: false,
    selectedJob: null
  });

  const openWizard = useCallback((jobId: string, jobTitle: string, company: string) => {
    setWizardState({
      isOpen: true,
      selectedJob: { id: jobId, title: jobTitle, company }
    });
  }, []);

  const closeWizard = useCallback(() => {
    setWizardState({
      isOpen: false,
      selectedJob: null
    });
    onComplete?.();
  }, [onComplete]);

  return {
    isOpen: wizardState.isOpen,
    selectedJob: wizardState.selectedJob,
    openWizard,
    closeWizard
  };
};
