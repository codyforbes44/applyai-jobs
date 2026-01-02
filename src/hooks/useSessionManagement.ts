import { useEffect, useState, useCallback, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface SessionManagementOptions {
  warningThresholdMinutes?: number;
  activityExtensionMinutes?: number;
  onSessionExpiring?: () => void;
  onSessionExpired?: () => void;
}

interface SessionState {
  isActive: boolean;
  expiresAt: Date | null;
  warningShown: boolean;
  lastActivity: Date;
}

// Supabase session typically expires after 1 hour
const DEFAULT_SESSION_DURATION_MS = 60 * 60 * 1000; // 1 hour
const DEFAULT_WARNING_THRESHOLD_MS = 5 * 60 * 1000; // 5 minutes before expiry

export const useSessionManagement = ({
  warningThresholdMinutes = 5,
  activityExtensionMinutes = 30,
  onSessionExpiring,
  onSessionExpired
}: SessionManagementOptions = {}) => {
  const { user, session, signOut } = useAuth();
  const { toast } = useToast();
  
  const [sessionState, setSessionState] = useState<SessionState>({
    isActive: false,
    expiresAt: null,
    warningShown: false,
    lastActivity: new Date()
  });
  
  const warningTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const expiryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activityThrottleRef = useRef<boolean>(false);

  // Calculate session expiry from JWT
  const getSessionExpiry = useCallback(() => {
    if (!session?.expires_at) return null;
    return new Date(session.expires_at * 1000);
  }, [session]);

  // Update activity timestamp (throttled)
  const updateActivity = useCallback(() => {
    if (activityThrottleRef.current) return;
    
    activityThrottleRef.current = true;
    setSessionState(prev => ({
      ...prev,
      lastActivity: new Date(),
      warningShown: false
    }));

    // Throttle activity updates to once per minute
    setTimeout(() => {
      activityThrottleRef.current = false;
    }, 60000);
  }, []);

  // Show session expiry warning
  const showExpiryWarning = useCallback(() => {
    if (sessionState.warningShown) return;

    setSessionState(prev => ({ ...prev, warningShown: true }));
    
    toast({
      title: "Session Expiring Soon",
      description: `Your session will expire in ${warningThresholdMinutes} minutes. Stay active to extend.`,
      duration: 10000
    });

    onSessionExpiring?.();
  }, [sessionState.warningShown, warningThresholdMinutes, toast, onSessionExpiring]);

  // Handle session expiry
  const handleSessionExpired = useCallback(async () => {
    toast({
      title: "Session Expired",
      description: "Your session has expired. Please sign in again.",
      variant: "destructive"
    });

    onSessionExpired?.();
    await signOut();
  }, [toast, onSessionExpired, signOut]);

  // Set up session monitoring
  useEffect(() => {
    if (!user || !session) {
      setSessionState({
        isActive: false,
        expiresAt: null,
        warningShown: false,
        lastActivity: new Date()
      });
      return;
    }

    const expiresAt = getSessionExpiry();
    if (!expiresAt) return;

    setSessionState(prev => ({
      ...prev,
      isActive: true,
      expiresAt
    }));

    const now = new Date();
    const timeUntilExpiry = expiresAt.getTime() - now.getTime();
    const timeUntilWarning = timeUntilExpiry - (warningThresholdMinutes * 60 * 1000);

    // Clear existing timeouts
    if (warningTimeoutRef.current) {
      clearTimeout(warningTimeoutRef.current);
    }
    if (expiryTimeoutRef.current) {
      clearTimeout(expiryTimeoutRef.current);
    }

    // Set warning timeout
    if (timeUntilWarning > 0) {
      warningTimeoutRef.current = setTimeout(showExpiryWarning, timeUntilWarning);
    } else if (timeUntilExpiry > 0) {
      // Already past warning threshold, show warning immediately
      showExpiryWarning();
    }

    // Set expiry timeout
    if (timeUntilExpiry > 0) {
      expiryTimeoutRef.current = setTimeout(handleSessionExpired, timeUntilExpiry);
    }

    return () => {
      if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
      if (expiryTimeoutRef.current) clearTimeout(expiryTimeoutRef.current);
    };
  }, [user, session, getSessionExpiry, warningThresholdMinutes, showExpiryWarning, handleSessionExpired]);

  // Track user activity
  useEffect(() => {
    if (!user) return;

    const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    
    const handleActivity = () => {
      updateActivity();
    };

    activityEvents.forEach(event => {
      window.addEventListener(event, handleActivity, { passive: true });
    });

    return () => {
      activityEvents.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
    };
  }, [user, updateActivity]);

  // Get remaining session time
  const getRemainingTime = useCallback(() => {
    if (!sessionState.expiresAt) return null;
    
    const remaining = sessionState.expiresAt.getTime() - Date.now();
    return remaining > 0 ? remaining : 0;
  }, [sessionState.expiresAt]);

  // Format remaining time as string
  const getFormattedRemainingTime = useCallback(() => {
    const remaining = getRemainingTime();
    if (remaining === null) return null;
    
    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  }, [getRemainingTime]);

  return {
    isSessionActive: sessionState.isActive,
    sessionExpiresAt: sessionState.expiresAt,
    lastActivity: sessionState.lastActivity,
    warningShown: sessionState.warningShown,
    getRemainingTime,
    getFormattedRemainingTime,
    updateActivity
  };
};
