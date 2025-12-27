import { useEffect } from 'react';
import {
  clearAllCaches,
  notifyServiceWorker,
  markHardRefreshRequested,
  checkAndClearHardRefreshFlag
} from '@/utils/hardRefresh';

/**
 * Hook that automatically performs a hard refresh when the user refreshes the page.
 * Clears all service worker caches before unload and ensures fresh content on reload.
 */
export const useHardRefresh = (): void => {
  useEffect(() => {
    // Check if this page load was triggered by a hard refresh request
    const wasHardRefresh = checkAndClearHardRefreshFlag();
    
    if (wasHardRefresh) {
      // Ensure caches are cleared on the fresh load
      clearAllCaches().then(() => {
        console.log('Hard refresh: Caches cleared on reload');
      });
      
      // Force service worker update check
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistration().then(registration => {
          if (registration) {
            registration.update();
          }
        });
      }
    }

    // Handler for when user is about to leave/refresh the page
    const handleBeforeUnload = (): void => {
      // Mark that we want a hard refresh
      markHardRefreshRequested();
      
      // Notify service worker to clear caches
      notifyServiceWorker();
      
      // Synchronously clear caches if possible
      if ('caches' in window) {
        caches.keys().then(names => {
          names.forEach(name => caches.delete(name));
        });
      }
    };

    // Add listener for page refresh/close
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);
};

export default useHardRefresh;
