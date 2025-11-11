import { useState, useEffect, useCallback } from 'react';
import { trackEvent } from '@/utils/analytics';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface PWAInstallState {
  isInstallable: boolean;
  isInstalled: boolean;
  platform: 'ios' | 'android' | 'desktop' | 'unknown';
  isStandalone: boolean;
  canPrompt: boolean;
  dismissCount: number;
  showPrompt: boolean;
  deferredPrompt: BeforeInstallPromptEvent | null;
}

interface UsePWAInstallReturn extends PWAInstallState {
  promptInstall: () => Promise<void>;
  dismissPrompt: () => void;
  neverShowAgain: () => void;
}

const STORAGE_KEYS = {
  DISMISS_COUNT: 'pwa_install_dismissed_count',
  LAST_SHOWN: 'pwa_install_last_shown',
  NEVER_SHOW: 'pwa_install_never_show',
  ENGAGEMENT_SCORE: 'pwa_engagement_score',
};

const MAX_DISMISSALS = 3;
const ENGAGEMENT_THRESHOLD = 30000; // 30 seconds
const MIN_TIME_BETWEEN_PROMPTS = 7 * 24 * 60 * 60 * 1000; // 7 days

export const usePWAInstall = (): UsePWAInstallReturn => {
  const [state, setState] = useState<PWAInstallState>({
    isInstallable: false,
    isInstalled: false,
    platform: 'unknown',
    isStandalone: false,
    canPrompt: false,
    dismissCount: 0,
    showPrompt: false,
    deferredPrompt: null,
  });

  // Detect platform
  const detectPlatform = useCallback((): 'ios' | 'android' | 'desktop' | 'unknown' => {
    const userAgent = navigator.userAgent.toLowerCase();
    
    if (/iphone|ipad|ipod/.test(userAgent)) {
      return 'ios';
    }
    if (/android/.test(userAgent)) {
      return 'android';
    }
    if (!/mobile/.test(userAgent)) {
      return 'desktop';
    }
    return 'unknown';
  }, []);

  // Check if running in standalone mode
  const checkStandalone = useCallback((): boolean => {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes('android-app://')
    );
  }, []);

  // Get dismiss count from localStorage
  const getDismissCount = useCallback((): number => {
    const count = localStorage.getItem(STORAGE_KEYS.DISMISS_COUNT);
    return count ? parseInt(count, 10) : 0;
  }, []);

  // Check if we should show the prompt
  const shouldShowPrompt = useCallback((): boolean => {
    // Never show if user said never
    if (localStorage.getItem(STORAGE_KEYS.NEVER_SHOW) === 'true') {
      return false;
    }

    // Don't show if dismissed too many times
    const dismissCount = getDismissCount();
    if (dismissCount >= MAX_DISMISSALS) {
      return false;
    }

    // Check time since last shown
    const lastShown = localStorage.getItem(STORAGE_KEYS.LAST_SHOWN);
    if (lastShown) {
      const timeSince = Date.now() - parseInt(lastShown, 10);
      if (timeSince < MIN_TIME_BETWEEN_PROMPTS) {
        return false;
      }
    }

    return true;
  }, [getDismissCount]);

  // Track engagement
  useEffect(() => {
    const startTime = Date.now();
    let engagementScore = 0;

    const trackEngagement = () => {
      engagementScore++;
      localStorage.setItem(STORAGE_KEYS.ENGAGEMENT_SCORE, engagementScore.toString());
    };

    const events = ['click', 'scroll', 'keypress', 'touchstart'];
    events.forEach(event => {
      document.addEventListener(event, trackEngagement, { passive: true });
    });

    // Check engagement after threshold
    const engagementTimer = setTimeout(() => {
      const timeOnSite = Date.now() - startTime;
      if (timeOnSite >= ENGAGEMENT_THRESHOLD && engagementScore >= 3) {
        setState(prev => ({
          ...prev,
          showPrompt: prev.canPrompt && shouldShowPrompt(),
        }));
        
        trackEvent('pwa_prompt_eligible', {
          timeOnSite,
          engagementScore,
          platform: detectPlatform(),
        });
      }
    }, ENGAGEMENT_THRESHOLD);

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, trackEngagement);
      });
      clearTimeout(engagementTimer);
    };
  }, [shouldShowPrompt, detectPlatform]);

  // Initialize PWA state
  useEffect(() => {
    const platform = detectPlatform();
    const isStandalone = checkStandalone();
    const dismissCount = getDismissCount();

    setState(prev => ({
      ...prev,
      platform,
      isStandalone,
      dismissCount,
      isInstalled: isStandalone,
    }));

    // Track if running as PWA
    if (isStandalone) {
      trackEvent('pwa_running_standalone', { platform });
    }

    // Listen for beforeinstallprompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const event = e as BeforeInstallPromptEvent;
      
      setState(prev => ({
        ...prev,
        isInstallable: true,
        canPrompt: true,
        deferredPrompt: event,
      }));

      trackEvent('pwa_install_eligible', { platform });
    };

    // Listen for appinstalled
    const handleAppInstalled = () => {
      setState(prev => ({
        ...prev,
        isInstalled: true,
        isInstallable: false,
        showPrompt: false,
      }));

      trackEvent('pwa_install_completed', {
        platform,
        timestamp: Date.now(),
      });

      // Clear dismissal data
      localStorage.removeItem(STORAGE_KEYS.DISMISS_COUNT);
      localStorage.removeItem(STORAGE_KEYS.LAST_SHOWN);
      localStorage.removeItem(STORAGE_KEYS.NEVER_SHOW);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [detectPlatform, checkStandalone, getDismissCount]);

  // Prompt install
  const promptInstall = useCallback(async () => {
    if (!state.deferredPrompt) {
      trackEvent('pwa_install_failed', {
        reason: 'no_deferred_prompt',
        platform: state.platform,
      });
      return;
    }

    try {
      trackEvent('pwa_install_started', { platform: state.platform });
      
      await state.deferredPrompt.prompt();
      const { outcome } = await state.deferredPrompt.userChoice;

      trackEvent('pwa_install_outcome', {
        outcome,
        platform: state.platform,
      });

      setState(prev => ({
        ...prev,
        deferredPrompt: null,
        showPrompt: false,
        isInstallable: outcome === 'dismissed',
      }));

      if (outcome === 'dismissed') {
        const newCount = state.dismissCount + 1;
        localStorage.setItem(STORAGE_KEYS.DISMISS_COUNT, newCount.toString());
        localStorage.setItem(STORAGE_KEYS.LAST_SHOWN, Date.now().toString());
      }
    } catch (error) {
      trackEvent('pwa_install_failed', {
        error: error instanceof Error ? error.message : 'unknown',
        platform: state.platform,
      });
    }
  }, [state.deferredPrompt, state.platform, state.dismissCount]);

  // Dismiss prompt
  const dismissPrompt = useCallback(() => {
    const newCount = state.dismissCount + 1;
    
    setState(prev => ({
      ...prev,
      showPrompt: false,
      dismissCount: newCount,
    }));

    localStorage.setItem(STORAGE_KEYS.DISMISS_COUNT, newCount.toString());
    localStorage.setItem(STORAGE_KEYS.LAST_SHOWN, Date.now().toString());

    trackEvent('pwa_prompt_dismissed', {
      dismissCount: newCount,
      platform: state.platform,
    });
  }, [state.dismissCount, state.platform]);

  // Never show again
  const neverShowAgain = useCallback(() => {
    setState(prev => ({
      ...prev,
      showPrompt: false,
    }));

    localStorage.setItem(STORAGE_KEYS.NEVER_SHOW, 'true');

    trackEvent('pwa_prompt_never_show', {
      platform: state.platform,
    });
  }, [state.platform]);

  return {
    ...state,
    promptInstall,
    dismissPrompt,
    neverShowAgain,
  };
};
