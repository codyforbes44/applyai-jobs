import { useState, useCallback } from 'react';

interface UseInterviewLauncherProps {
  onComplete?: () => void;
}

interface InterviewLauncherState {
  isOpen: boolean;
  mode: 'instant' | 'scheduled';
  selectedJob: {
    id: string;
    title: string;
    company: string;
  } | null;
}

export const useInterviewLauncher = ({ onComplete }: UseInterviewLauncherProps = {}) => {
  const [launcherState, setLauncherState] = useState<InterviewLauncherState>({
    isOpen: false,
    mode: 'instant',
    selectedJob: null
  });

  const openLauncher = useCallback((jobId: string, jobTitle: string, company: string, mode: 'instant' | 'scheduled' = 'instant') => {
    setLauncherState({
      isOpen: true,
      mode,
      selectedJob: { id: jobId, title: jobTitle, company }
    });
  }, []);

  const closeLauncher = useCallback(() => {
    setLauncherState({
      isOpen: false,
      mode: 'instant',
      selectedJob: null
    });
    onComplete?.();
  }, [onComplete]);

  return {
    isOpen: launcherState.isOpen,
    mode: launcherState.mode,
    selectedJob: launcherState.selectedJob,
    openLauncher,
    closeLauncher
  };
};
