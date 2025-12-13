import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type SecureInterviewStep = 'intro' | 'mfa' | 'identity' | 'interview' | 'complete';

interface SecureInterviewSession {
  sessionId: string | null;
  sessionToken: string | null;
  step: SecureInterviewStep;
  loading: boolean;
  error: string | null;
}

interface CreateSessionParams {
  jobId: string;
  email: string;
  name: string;
  phone?: string;
}

export const useSecureInterviewSession = () => {
  const [session, setSession] = useState<SecureInterviewSession>({
    sessionId: null,
    sessionToken: null,
    step: 'intro',
    loading: false,
    error: null,
  });

  const createSession = async (params: CreateSessionParams) => {
    setSession(prev => ({ ...prev, loading: true, error: null }));

    try {
      const { data, error } = await supabase.functions.invoke('create-secure-interview-session', {
        body: {
          jobId: params.jobId,
          email: params.email,
          name: params.name,
          phone: params.phone,
          ipAddress: await fetch('https://api.ipify.org?format=json')
            .then(res => res.json())
            .then(data => data.ip)
            .catch(() => null),
          userAgent: navigator.userAgent,
        },
      });

      if (error) throw error;

      setSession(prev => ({
        ...prev,
        sessionId: data.sessionId,
        sessionToken: data.sessionToken,
        step: 'mfa',
        loading: false,
      }));

      return { sessionId: data.sessionId, sessionToken: data.sessionToken };
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to create secure interview session';
      setSession(prev => ({ ...prev, loading: false, error: errorMessage }));
      toast.error(errorMessage);
      throw error;
    }
  };

  const updateSessionStep = async (step: SecureInterviewStep, additionalData?: any) => {
    if (!session.sessionId || !session.sessionToken) {
      toast.error('No active session');
      return;
    }

    setSession(prev => ({ ...prev, loading: true }));

    try {
      const { error } = await supabase.functions.invoke('update-secure-interview-session', {
        body: {
          sessionId: session.sessionId,
          sessionToken: session.sessionToken,
          step,
          ...additionalData,
        },
      });

      if (error) throw error;

      setSession(prev => ({ ...prev, step, loading: false }));
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to update session';
      setSession(prev => ({ ...prev, loading: false, error: errorMessage }));
      toast.error(errorMessage);
      throw error;
    }
  };

  const completeSession = async (
    conversationId?: string,
    handoffData?: {
      jobId: string;
      candidateData: {
        name: string;
        email: string;
        phone?: string;
      };
    }
  ) => {
    if (!session.sessionId || !session.sessionToken) return;

    try {
      await supabase.functions.invoke('complete-secure-interview-session', {
        body: {
          sessionId: session.sessionId,
          sessionToken: session.sessionToken,
          conversationId,
          triggerATSHandoff: true,
          handoffData: handoffData ? {
            job_id: handoffData.jobId,
            candidate_data: handoffData.candidateData,
          } : undefined,
        },
      });

      setSession(prev => ({ ...prev, step: 'complete' }));
    } catch (error: any) {
      console.error('Error completing session:', error);
      toast.error('Failed to complete interview session');
    }
  };

  return {
    session,
    createSession,
    updateSessionStep,
    completeSession,
  };
};
