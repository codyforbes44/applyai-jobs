import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { trackEvent } from '@/utils/analytics';

export interface NotificationPreferences {
  job_matches: boolean;
  application_updates: boolean;
  interview_reminders: boolean;
  system_updates: boolean;
  marketing: boolean;
}

interface UseNotificationsReturn {
  permission: NotificationPermission;
  isSupported: boolean;
  isSubscribed: boolean;
  preferences: NotificationPreferences | null;
  loading: boolean;
  requestPermission: () => Promise<boolean>;
  subscribe: () => Promise<boolean>;
  unsubscribe: () => Promise<boolean>;
  updatePreferences: (prefs: Partial<NotificationPreferences>) => Promise<boolean>;
  testNotification: () => Promise<void>;
}

const VAPID_PUBLIC_KEY = 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SxRuTdG6hSLjS-oJMxLCxUgN7Mq-1hTEP-tMQCuHU-WH5vgFkgPQUYQ';

export function useNotifications(): UseNotificationsReturn {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const isSupported = 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;

  // Load current subscription and preferences
  useEffect(() => {
    const loadState = async () => {
      if (!isSupported) {
        setLoading(false);
        return;
      }

      try {
        setPermission(Notification.permission);

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        // Check if subscribed
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        setIsSubscribed(!!subscription);

        // Load preferences
        const { data: prefs } = await supabase
          .from('notification_preferences')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (prefs) {
          setPreferences({
            job_matches: prefs.job_matches,
            application_updates: prefs.application_updates,
            interview_reminders: prefs.interview_reminders,
            system_updates: prefs.system_updates,
            marketing: prefs.marketing,
          });
        } else {
          // Create default preferences
          const defaultPrefs: NotificationPreferences = {
            job_matches: true,
            application_updates: true,
            interview_reminders: true,
            system_updates: false,
            marketing: false,
          };
          
          await supabase.from('notification_preferences').insert({
            user_id: user.id,
            ...defaultPrefs,
          });
          
          setPreferences(defaultPrefs);
        }

        trackEvent('notifications_state_loaded', {
          permission: Notification.permission,
          isSubscribed: !!subscription,
        });
      } catch (error) {
        console.error('Failed to load notification state:', error);
      } finally {
        setLoading(false);
      }
    };

    loadState();
  }, [isSupported]);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!isSupported) {
      toast({
        title: 'Not Supported',
        description: 'Push notifications are not supported in this browser.',
        variant: 'destructive',
      });
      return false;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);

      trackEvent('notification_permission_requested', {
        result,
        previousPermission: permission,
      });

      if (result === 'granted') {
        toast({
          title: 'Notifications Enabled',
          description: 'You will now receive push notifications.',
        });
        return true;
      } else if (result === 'denied') {
        toast({
          title: 'Permission Denied',
          description: 'You can enable notifications in your browser settings.',
          variant: 'destructive',
        });
        return false;
      }

      return false;
    } catch (error) {
      console.error('Failed to request permission:', error);
      toast({
        title: 'Error',
        description: 'Failed to request notification permission.',
        variant: 'destructive',
      });
      return false;
    }
  }, [isSupported, permission, toast]);

  const subscribe = useCallback(async (): Promise<boolean> => {
    if (!isSupported) return false;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: 'Authentication Required',
          description: 'Please sign in to enable notifications.',
          variant: 'destructive',
        });
        return false;
      }

      if (Notification.permission !== 'granted') {
        const granted = await requestPermission();
        if (!granted) return false;
      }

      const registration = await navigator.serviceWorker.ready;
      
      // Subscribe to push notifications
      const applicationServerKey = urlBase64ToUint8Array(VAPID_PUBLIC_KEY);
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey as BufferSource,
      });

      // Save subscription to database
      const subscriptionJson = subscription.toJSON();
      const { error } = await supabase.from('push_subscriptions').insert({
        user_id: user.id,
        endpoint: subscription.endpoint,
        p256dh: subscriptionJson.keys?.p256dh || '',
        auth: subscriptionJson.keys?.auth || '',
        user_agent: navigator.userAgent,
      });

      if (error) throw error;

      setIsSubscribed(true);
      
      trackEvent('notification_subscribed', {
        endpoint: subscription.endpoint,
      });

      toast({
        title: 'Subscribed',
        description: 'Successfully subscribed to push notifications.',
      });

      return true;
    } catch (error) {
      console.error('Failed to subscribe:', error);
      toast({
        title: 'Subscription Failed',
        description: 'Failed to subscribe to push notifications.',
        variant: 'destructive',
      });
      return false;
    }
  }, [isSupported, requestPermission, toast]);

  const unsubscribe = useCallback(async (): Promise<boolean> => {
    if (!isSupported) return false;

    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();

      if (subscription) {
        await subscription.unsubscribe();
        
        // Remove from database
        await supabase
          .from('push_subscriptions')
          .delete()
          .eq('endpoint', subscription.endpoint);

        setIsSubscribed(false);
        
        trackEvent('notification_unsubscribed');

        toast({
          title: 'Unsubscribed',
          description: 'You will no longer receive push notifications.',
        });

        return true;
      }

      return false;
    } catch (error) {
      console.error('Failed to unsubscribe:', error);
      toast({
        title: 'Error',
        description: 'Failed to unsubscribe from notifications.',
        variant: 'destructive',
      });
      return false;
    }
  }, [isSupported, toast]);

  const updatePreferences = useCallback(async (prefs: Partial<NotificationPreferences>): Promise<boolean> => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      const { error } = await supabase
        .from('notification_preferences')
        .update(prefs)
        .eq('user_id', user.id);

      if (error) throw error;

      setPreferences(prev => prev ? { ...prev, ...prefs } : null);
      
      trackEvent('notification_preferences_updated', prefs);

      toast({
        title: 'Preferences Updated',
        description: 'Your notification preferences have been saved.',
      });

      return true;
    } catch (error) {
      console.error('Failed to update preferences:', error);
      toast({
        title: 'Error',
        description: 'Failed to update notification preferences.',
        variant: 'destructive',
      });
      return false;
    }
  }, [toast]);

  const testNotification = useCallback(async () => {
    if (Notification.permission !== 'granted') {
      toast({
        title: 'Permission Required',
        description: 'Please enable notifications first.',
        variant: 'destructive',
      });
      return;
    }

    try {
      await supabase.functions.invoke('send-notification', {
        body: {
          title: 'Test Notification',
          body: 'This is a test notification from Apply AI!',
          type: 'test',
        },
      });

      toast({
        title: 'Test Sent',
        description: 'A test notification has been sent to your device.',
      });

      trackEvent('notification_test_sent');
    } catch (error) {
      console.error('Failed to send test notification:', error);
      toast({
        title: 'Test Failed',
        description: 'Failed to send test notification.',
        variant: 'destructive',
      });
    }
  }, [toast]);

  return {
    permission,
    isSupported,
    isSubscribed,
    preferences,
    loading,
    requestPermission,
    subscribe,
    unsubscribe,
    updatePreferences,
    testNotification,
  };
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}
