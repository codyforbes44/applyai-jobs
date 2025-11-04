/**
 * Device Fingerprinting Utility
 * Generates a unique fingerprint for each device to detect suspicious logins
 */

interface DeviceInfo {
  screen: string;
  timezone: number;
  language: string;
  platform: string;
  vendor: string;
  colorDepth: number;
  hardwareConcurrency: number;
  deviceMemory?: number;
  canvas?: string;
}

/**
 * Generate a canvas fingerprint
 */
const getCanvasFingerprint = (): string => {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'no-canvas';

    canvas.width = 200;
    canvas.height = 50;
    
    ctx.textBaseline = 'top';
    ctx.font = '14px Arial';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#f60';
    ctx.fillRect(125, 1, 62, 20);
    ctx.fillStyle = '#069';
    ctx.fillText('Device Fingerprint', 2, 15);
    ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
    ctx.fillText('Device Fingerprint', 4, 17);

    return canvas.toDataURL();
  } catch (e) {
    return 'canvas-error';
  }
};

/**
 * Collect device information
 */
const collectDeviceInfo = (): DeviceInfo => {
  const nav = navigator as any;
  
  return {
    screen: `${screen.width}x${screen.height}x${screen.colorDepth}`,
    timezone: new Date().getTimezoneOffset(),
    language: navigator.language,
    platform: navigator.platform,
    vendor: navigator.vendor,
    colorDepth: screen.colorDepth,
    hardwareConcurrency: navigator.hardwareConcurrency || 0,
    deviceMemory: nav.deviceMemory,
    canvas: getCanvasFingerprint(),
  };
};

/**
 * Hash a string using SubtleCrypto API
 */
const hashString = async (str: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

/**
 * Generate a unique device fingerprint
 */
export const generateDeviceFingerprint = async (): Promise<string> => {
  const deviceInfo = collectDeviceInfo();
  const fingerprint = JSON.stringify(deviceInfo);
  return await hashString(fingerprint);
};

/**
 * Get a human-readable device name
 */
export const getDeviceName = (): string => {
  const ua = navigator.userAgent;
  
  // Mobile detection
  if (/Android/i.test(ua)) return 'Android Device';
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/iPad/i.test(ua)) return 'iPad';
  if (/Windows Phone/i.test(ua)) return 'Windows Phone';
  
  // Desktop detection
  if (/Windows/i.test(ua)) return 'Windows PC';
  if (/Macintosh|MacIntel|MacPPC|Mac68K/i.test(ua)) return 'Mac';
  if (/Linux/i.test(ua)) return 'Linux PC';
  
  // Browser-based fallback
  if (/Chrome/i.test(ua)) return 'Chrome Browser';
  if (/Firefox/i.test(ua)) return 'Firefox Browser';
  if (/Safari/i.test(ua)) return 'Safari Browser';
  if (/Edge/i.test(ua)) return 'Edge Browser';
  
  return 'Unknown Device';
};

/**
 * Store device fingerprint in localStorage
 */
export const storeDeviceFingerprint = (fingerprint: string) => {
  try {
    localStorage.setItem('device_fingerprint', fingerprint);
    localStorage.setItem('device_name', getDeviceName());
  } catch (e) {
    console.error('Failed to store device fingerprint:', e);
  }
};

/**
 * Get stored device fingerprint
 */
export const getStoredFingerprint = (): string | null => {
  try {
    return localStorage.getItem('device_fingerprint');
  } catch (e) {
    return null;
  }
};

/**
 * Check if device is trusted
 */
export const isDeviceTrusted = async (userId: string, fingerprint: string): Promise<boolean> => {
  // This will be checked against the database via Supabase
  // For now, just check if fingerprint exists in localStorage
  const stored = getStoredFingerprint();
  return stored === fingerprint;
};
