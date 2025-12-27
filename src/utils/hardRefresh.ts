/**
 * Hard Refresh Utilities
 * Provides functions to clear all caches and force fresh content loading
 */

const HARD_REFRESH_KEY = 'hardRefreshRequested';

/**
 * Clear all service worker caches
 */
export async function clearAllCaches(): Promise<boolean> {
  if (!('caches' in window)) {
    return false;
  }

  try {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map(cacheName => caches.delete(cacheName)));
    console.log('All caches cleared:', cacheNames);
    return true;
  } catch (error) {
    console.error('Failed to clear caches:', error);
    return false;
  }
}

/**
 * Send HARD_REFRESH message to service worker
 */
export async function notifyServiceWorker(): Promise<void> {
  if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) {
    return;
  }

  try {
    navigator.serviceWorker.controller.postMessage({ type: 'HARD_REFRESH' });
  } catch (error) {
    console.error('Failed to notify service worker:', error);
  }
}

/**
 * Mark that a hard refresh was requested (call before page unload)
 */
export function markHardRefreshRequested(): void {
  try {
    sessionStorage.setItem(HARD_REFRESH_KEY, 'true');
  } catch (error) {
    // sessionStorage not available
  }
}

/**
 * Check if a hard refresh was requested and clear the flag
 */
export function checkAndClearHardRefreshFlag(): boolean {
  try {
    const wasRequested = sessionStorage.getItem(HARD_REFRESH_KEY) === 'true';
    if (wasRequested) {
      sessionStorage.removeItem(HARD_REFRESH_KEY);
    }
    return wasRequested;
  } catch (error) {
    return false;
  }
}

/**
 * Perform a hard refresh - clears caches and reloads the page
 */
export async function hardRefresh(): Promise<void> {
  await clearAllCaches();
  await notifyServiceWorker();
  
  // Force reload bypassing cache
  window.location.reload();
}

/**
 * Force update check and hard refresh
 */
export async function forceUpdate(): Promise<void> {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        await registration.update();
      }
    } catch (error) {
      console.error('Failed to update service worker:', error);
    }
  }

  await hardRefresh();
}
