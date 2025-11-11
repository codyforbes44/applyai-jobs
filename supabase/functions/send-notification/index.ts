import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  data?: Record<string, any>;
  type?: string;
  userId?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Send notification function invoked');

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get the authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    // Verify the user
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);

    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    // Parse request body
    const payload: NotificationPayload = await req.json();
    const { title, body, icon, badge, data, type, userId } = payload;

    console.log('Notification payload:', { title, body, type, userId: userId || user.id });

    // Check user's notification preferences
    const targetUserId = userId || user.id;
    const { data: preferences } = await supabaseClient
      .from('notification_preferences')
      .select('*')
      .eq('user_id', targetUserId)
      .single();

    // Check if this type of notification is enabled
    if (preferences && type) {
      const typeMap: Record<string, keyof typeof preferences> = {
        'job_match': 'job_matches',
        'application_update': 'application_updates',
        'interview_reminder': 'interview_reminders',
        'system_update': 'system_updates',
        'marketing': 'marketing',
      };

      const prefKey = typeMap[type];
      if (prefKey && !preferences[prefKey]) {
        console.log(`User has disabled ${type} notifications`);
        return new Response(
          JSON.stringify({ message: 'Notification type disabled by user' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
        );
      }
    }

    // Get user's push subscriptions
    const { data: subscriptions, error: subError } = await supabaseClient
      .from('push_subscriptions')
      .select('*')
      .eq('user_id', targetUserId);

    if (subError) {
      console.error('Failed to fetch subscriptions:', subError);
      throw subError;
    }

    if (!subscriptions || subscriptions.length === 0) {
      console.log('No subscriptions found for user');
      return new Response(
        JSON.stringify({ message: 'No push subscriptions found' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    console.log(`Found ${subscriptions.length} subscription(s) for user`);

    // Get VAPID keys from environment
    const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY');
    const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY');

    if (!vapidPublicKey || !vapidPrivateKey) {
      throw new Error('VAPID keys not configured');
    }

    // Send notification to each subscription
    const results = await Promise.allSettled(
      subscriptions.map(async (subscription) => {
        const pushSubscription = {
          endpoint: subscription.endpoint,
          keys: {
            p256dh: subscription.p256dh,
            auth: subscription.auth,
          },
        };

        const notificationPayload = JSON.stringify({
          title: title || 'Apply AI',
          body: body || 'You have a new notification',
          icon: icon || '/ai-recruit-logo-square.png',
          badge: badge || '/ai-recruit-logo-square.png',
          data: data || {},
        });

        console.log('Sending push to endpoint:', subscription.endpoint.substring(0, 50) + '...');

        // Note: In a production environment, you would use a proper Web Push library
        // For now, we'll use fetch to send to the push service
        const response = await fetch(pushSubscription.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'TTL': '86400',
          },
          body: notificationPayload,
        });

        if (!response.ok) {
          console.error('Push failed:', response.status, response.statusText);
          
          // If subscription is no longer valid, remove it
          if (response.status === 404 || response.status === 410) {
            console.log('Removing invalid subscription');
            await supabaseClient
              .from('push_subscriptions')
              .delete()
              .eq('endpoint', subscription.endpoint);
          }
          
          throw new Error(`Push failed: ${response.status}`);
        }

        // Update last_used_at
        await supabaseClient
          .from('push_subscriptions')
          .update({ last_used_at: new Date().toISOString() })
          .eq('id', subscription.id);

        console.log('Push sent successfully');
        return { success: true, endpoint: subscription.endpoint };
      })
    );

    const successful = results.filter((r) => r.status === 'fulfilled').length;
    const failed = results.filter((r) => r.status === 'rejected').length;

    console.log(`Notification sent: ${successful} successful, ${failed} failed`);

    return new Response(
      JSON.stringify({
        message: 'Notifications sent',
        sent: successful,
        failed: failed,
        results: results,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  } catch (error) {
    console.error('Error sending notification:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    );
  }
});
