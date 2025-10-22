import { useState, useCallback } from 'react';

interface UseApplicationWizardProps {
  onComplete?: () => void;
}

interface ApplicationWizardState {
  isOpen: boolean;
  mode: 'quick' | 'secure';
  selectedJob: {
    id: string;
    title: string;
    company: string;
  } | null;
}

export const useApplicationWizard = ({ onComplete }: UseApplicationWizardProps = {}) => {
  const [wizardState, setWizardState] = useState<ApplicationWizardState>({
    isOpen: false,
    mode: 'secure',
    selectedJob: null
  });

  const openWizard = useCallback((jobId: string, jobTitle: string, company: string, mode: 'quick' | 'secure' = 'secure') => {
    setWizardState({
      isOpen: true,
      mode,
      selectedJob: { id: jobId, title: jobTitle, company }
    });
  }, []);

  const closeWizard = useCallback(() => {
    setWizardState({
      isOpen: false,
      mode: 'secure',
      selectedJob: null
    });
    onComplete?.();
  }, [onComplete]);

  return {
    isOpen: wizardState.isOpen,
    mode: wizardState.mode,
    selectedJob: wizardState.selectedJob,
    openWizard,
    closeWizard
  };
};
