import { createContext, useContext, ReactNode } from 'react';
import { useAnonymousUser } from '@/hooks/useAnonymousUser';

interface AnonymousUserContextType {
  anonymousUser: any;
  loading: boolean;
  trackInteraction: (type: string, data?: any) => Promise<void>;
  updateProfile: (updates: any) => Promise<void>;
  addJobSearch: (searchTerm: string) => Promise<void>;
  addViewedJob: (jobId: string) => Promise<void>;
  addAppliedJob: (jobId: string) => Promise<void>;
  inferSkillsFromInteractions: () => Promise<void>;
  generateRecommendations: () => Promise<any[]>;
  isUnauthorized: boolean;
  role: string;
}

const AnonymousUserContext = createContext<AnonymousUserContextType | undefined>(undefined);

interface AnonymousUserProviderProps {
  children: ReactNode;
}

export function AnonymousUserProvider({ children }: AnonymousUserProviderProps) {
  const anonymousUserData = useAnonymousUser();

  return (
    <AnonymousUserContext.Provider value={anonymousUserData}>
      {children}
    </AnonymousUserContext.Provider>
  );
}

export function useAnonymousUserContext() {
  const context = useContext(AnonymousUserContext);
  if (context === undefined) {
    throw new Error('useAnonymousUserContext must be used within an AnonymousUserProvider');
  }
  return context;
}