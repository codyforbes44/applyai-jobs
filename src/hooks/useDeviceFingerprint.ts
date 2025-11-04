import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { 
  generateDeviceFingerprint, 
  getDeviceName, 
  storeDeviceFingerprint,
  getStoredFingerprint 
} from '@/utils/deviceFingerprint';

interface DeviceFingerprintHook {
  fingerprint: string | null;
  deviceName: string;
  isTrusted: boolean;
  loading: boolean;
  registerDevice: () => Promise<void>;
}

/**
 * Hook to manage device fingerprinting for security
 */
export const useDeviceFingerprint = (userId?: string): DeviceFingerprintHook => {
  const [fingerprint, setFingerprint] = useState<string | null>(null);
  const [deviceName] = useState(getDeviceName());
  const [isTrusted, setIsTrusted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeFingerprint = async () => {
      try {
        // Check if fingerprint already exists
        let storedFingerprint = getStoredFingerprint();
        
        if (!storedFingerprint) {
          // Generate new fingerprint
          storedFingerprint = await generateDeviceFingerprint();
          storeDeviceFingerprint(storedFingerprint);
        }
        
        setFingerprint(storedFingerprint);

        // Check if device is trusted (if user is logged in)
        if (userId && storedFingerprint) {
          const { data } = await supabase
            .from('device_fingerprints')
            .select('trusted')
            .eq('user_id', userId)
            .eq('fingerprint_hash', storedFingerprint)
            .maybeSingle();
          
          setIsTrusted(data?.trusted || false);
        }
      } catch (error) {
        console.error('Failed to initialize device fingerprint:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeFingerprint();
  }, [userId]);

  const registerDevice = async () => {
    if (!userId || !fingerprint) return;

    try {
      await supabase
        .from('device_fingerprints')
        .upsert({
          user_id: userId,
          fingerprint_hash: fingerprint,
          device_name: deviceName,
          trusted: true,
          last_used: new Date().toISOString(),
        }, {
          onConflict: 'user_id,fingerprint_hash'
        });
      
      setIsTrusted(true);
    } catch (error) {
      console.error('Failed to register device:', error);
    }
  };

  return {
    fingerprint,
    deviceName,
    isTrusted,
    loading,
    registerDevice,
  };
};
