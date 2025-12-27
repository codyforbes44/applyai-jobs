import { useState, useEffect } from 'react';
import { clearAllCaches } from '@/utils/hardRefresh';

interface ServiceWorkerState {
  registration: ServiceWorkerRegistration | null;
  isSupported: boolean;
  isInstalled: boolean;
  waitingWorker: ServiceWorker | null;
  showReload: boolean;
  error: string | null;
}

interface UseServiceWorkerReturn extends ServiceWorkerState {
  updateServiceWorker: () => void;
  skipWaiting: () => void;
  hardRefresh: () => Promise<void>;
}

export const useServiceWorker = (): UseServiceWorkerReturn => {
  const [state, setState] = useState<ServiceWorkerState>({
    registration: null,
    isSupported: 'serviceWorker' in navigator,
    isInstalled: false,
    waitingWorker: null,
    showReload: false,
    error: null
  });

  useEffect(() => {
    if (!state.isSupported) return;

    const registerSW = async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/'
        });

        setState(prev => ({
          ...prev,
          registration,
          isInstalled: true
        }));

        // Check for waiting service worker
        if (registration.waiting) {
          setState(prev => ({
            ...prev,
            waitingWorker: registration.waiting,
            showReload: true
          }));
        }

        // Listen for waiting service worker
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                setState(prev => ({
                  ...prev,
                  waitingWorker: newWorker,
                  showReload: true
                }));
              }
            });
          }
        });

        console.log('Service Worker registered successfully');
      } catch (error) {
        console.error('Service Worker registration failed:', error);
        setState(prev => ({
          ...prev,
          error: error instanceof Error ? error.message : 'Failed to register service worker'
        }));
      }
    };

    registerSW();

    // Listen for controller change (new SW activated)
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      window.location.reload();
    });

    // Listen for messages from service worker
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data && event.data.type === 'SKIP_WAITING') {
        window.location.reload();
      }
    });

  }, [state.isSupported]);

  const updateServiceWorker = async () => {
    if (state.registration) {
      try {
        await state.registration.update();
        console.log('Service Worker update triggered');
      } catch (error) {
        console.error('Service Worker update failed:', error);
      }
    }
  };

  const skipWaiting = () => {
    if (state.waitingWorker) {
      state.waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      setState(prev => ({
        ...prev,
        showReload: false
      }));
    }
  };

  const hardRefresh = async () => {
    // Clear all caches first
    await clearAllCaches();
    
    // Notify service worker
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: 'HARD_REFRESH' });
    }
    
    // Update service worker
    if (state.registration) {
      await state.registration.update();
    }
    
    // Reload the page
    window.location.reload();
  };

  return {
    ...state,
    updateServiceWorker,
    skipWaiting,
    hardRefresh
  };
};

export default useServiceWorker;