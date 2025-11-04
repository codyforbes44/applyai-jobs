// Auto Security Monitoring Cron Job
// Runs every 5 minutes to detect and block malicious actors

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.54.0';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

interface SecurityAlert {
  alert_type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  details: any;
  ip_address?: string;
  user_id?: string;
}

Deno.serve(async (req) => {
  try {
    // Verify this is a cron job request
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.includes(Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const alerts: SecurityAlert[] = [];
    const now = new Date();
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

    console.log('🔒 Starting security monitoring scan...');

    // 1. Check for excessive failed login attempts by IP
    const { data: failedLogins } = await supabase
      .from('security_events')
      .select('ip_address')
      .eq('event_type', 'failed_login')
      .gte('created_at', oneHourAgo.toISOString());

    if (failedLogins) {
      const ipCounts = failedLogins.reduce((acc: any, event: any) => {
        if (event.ip_address) {
          acc[event.ip_address] = (acc[event.ip_address] || 0) + 1;
        }
        return acc;
      }, {});

      for (const [ip, count] of Object.entries(ipCounts)) {
        if (count >= 10) {
          // Block this IP
          await supabase
            .from('blocked_ips')
            .upsert({
              ip_address: ip,
              reason: `Excessive failed login attempts: ${count} in 1 hour`,
              block_type: 'auto',
              blocked_until: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
            }, {
              onConflict: 'ip_address'
            });

          alerts.push({
            alert_type: 'brute_force_detected',
            severity: 'critical',
            description: `IP ${ip} blocked for excessive failed login attempts`,
            details: { ip_address: ip, failed_attempts: count, time_window: '1 hour' },
            ip_address: ip,
          });

          console.log(`🚨 Blocked IP ${ip} - ${count} failed login attempts`);
        }
      }
    }

    // 2. Check for suspicious request patterns (potential scraping)
    const { data: requestFingerprints } = await supabase
      .from('request_fingerprints')
      .select('*')
      .gte('last_seen', fiveMinutesAgo.toISOString())
      .gte('request_count', 50);

    if (requestFingerprints && requestFingerprints.length > 0) {
      for (const fingerprint of requestFingerprints) {
        if (!fingerprint.blocked) {
          // Block this fingerprint
          await supabase
            .from('request_fingerprints')
            .update({
              blocked: true,
              blocked_until: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
              block_reason: `High request volume: ${fingerprint.request_count} requests in 5 minutes`,
            })
            .eq('id', fingerprint.id);

          alerts.push({
            alert_type: 'scraping_detected',
            severity: 'high',
            description: 'Potential scraping activity detected and blocked',
            details: { 
              fingerprint_id: fingerprint.id,
              request_count: fingerprint.request_count,
              ip_address: fingerprint.ip_address,
            },
            ip_address: fingerprint.ip_address,
          });

          console.log(`🚨 Blocked fingerprint ${fingerprint.fingerprint_hash} - ${fingerprint.request_count} requests in 5 minutes`);
        }
      }
    }

    // 3. Check for account takeover attempts (multiple failed logins for same user)
    const { data: failedUserLogins } = await supabase
      .from('security_events')
      .select('event_details')
      .eq('event_type', 'failed_login')
      .gte('created_at', oneHourAgo.toISOString());

    if (failedUserLogins) {
      const userAttempts = failedUserLogins.reduce((acc: any, event: any) => {
        const email = event.event_details?.email;
        if (email) {
          acc[email] = (acc[email] || 0) + 1;
        }
        return acc;
      }, {});

      for (const [email, count] of Object.entries(userAttempts)) {
        if (count >= 10) {
          alerts.push({
            alert_type: 'account_takeover_attempt',
            severity: 'critical',
            description: `Possible account takeover attempt on ${email}`,
            details: { email, failed_attempts: count, time_window: '1 hour' },
          });

          console.log(`🚨 Account takeover attempt detected for ${email}`);
        }
      }
    }

    // 4. Check for high volume of new device registrations (suspicious activity)
    const { data: newDevices } = await supabase
      .from('device_fingerprints')
      .select('user_id')
      .gte('first_used', oneHourAgo.toISOString());

    if (newDevices && newDevices.length > 100) {
      alerts.push({
        alert_type: 'unusual_device_activity',
        severity: 'medium',
        description: 'Unusually high number of new device registrations',
        details: { device_count: newDevices.length, time_window: '1 hour' },
      });

      console.log(`⚠️  High volume of new devices: ${newDevices.length} in 1 hour`);
    }

    // 5. Save all alerts to security_alerts table
    if (alerts.length > 0) {
      const { error: insertError } = await supabase
        .from('security_alerts')
        .insert(alerts);

      if (insertError) {
        console.error('Failed to save security alerts:', insertError);
      } else {
        console.log(`✅ Saved ${alerts.length} security alerts`);
      }
    }

    const summary = {
      timestamp: now.toISOString(),
      alerts_generated: alerts.length,
      alerts_by_severity: {
        critical: alerts.filter(a => a.severity === 'critical').length,
        high: alerts.filter(a => a.severity === 'high').length,
        medium: alerts.filter(a => a.severity === 'medium').length,
        low: alerts.filter(a => a.severity === 'low').length,
      },
      actions_taken: {
        ips_blocked: alerts.filter(a => a.alert_type === 'brute_force_detected').length,
        fingerprints_blocked: alerts.filter(a => a.alert_type === 'scraping_detected').length,
      },
    };

    console.log('✅ Security monitoring scan complete:', summary);

    return new Response(JSON.stringify({
      success: true,
      summary,
      alerts,
    }), {
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Security monitoring error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message,
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
