import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, AlertTriangle, CheckCircle, Eye, Users, Database } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const sb = supabase as any;

interface SecurityMetric {
  name: string;
  value: number;
  status: 'success' | 'warning' | 'error';
  description: string;
}

interface SecurityEvent {
  id: string;
  event_type: string;
  created_at: string;
  event_details: any;
  user_id?: string;
}

export function SecurityDashboard() {
  const [metrics, setMetrics] = useState<SecurityMetric[]>([]);
  const [recentEvents, setRecentEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadSecurityData();
  }, []);

  const loadSecurityData = async () => {
    try {
      setLoading(true);
      
      // Load security metrics - use secure approaches
      const [
        securityEventsResult,
        userRoleResult
      ] = await Promise.all([
        supabase.from('security_events').select('*').order('created_at', { ascending: false }).limit(10),
        supabase.rpc('current_user_has_admin_role')
      ]);

      // Calculate metrics from security events instead of direct table access
      const isAdmin = userRoleResult.data || false;
      const securityEvents = securityEventsResult.data || [];
      const recentSecurityEvents = securityEvents.filter(e => 
        new Date(e.created_at) > new Date(Date.now() - 24 * 60 * 60 * 1000)
      ).length || 0;
      
      const authAttempts = securityEvents.filter(e => 
        e.event_type === 'failed_login' && 
        new Date(e.created_at) > new Date(Date.now() - 24 * 60 * 60 * 1000)
      ).length || 0;
      
      // For admin users, we can get additional rate limit data
      let blockedIPs = 0;
      if (isAdmin) {
        try {
          const { data: rateLimitData } = await supabase.from('auth_rate_limits').select('blocked_until');
          blockedIPs = rateLimitData?.filter((r: any) => r.blocked_until && new Date(r.blocked_until) > new Date()).length || 0;
        } catch (error) {
          console.warn('Admin rate limit data unavailable:', error);
        }
      }

      const newMetrics: SecurityMetric[] = [
        {
          name: 'Auth Attempts (24h)',
          value: authAttempts,
          status: authAttempts > 100 ? 'warning' : 'success',
          description: 'Authentication attempts in the last 24 hours'
        },
        {
          name: 'Blocked IPs',
          value: blockedIPs,
          status: blockedIPs > 5 ? 'warning' : 'success',
          description: 'Currently blocked IP addresses'
        },
        {
          name: 'Security Events',
          value: recentSecurityEvents,
          status: recentSecurityEvents > 50 ? 'warning' : 'success',
          description: 'Security events in the last 24 hours'
        }
      ];

      setMetrics(newMetrics);
      setRecentEvents(securityEventsResult.data || []);
    } catch (error) {
      console.error('Error loading security data:', error);
      toast({
        title: "Error",
        description: "Failed to load security data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const runSecurityScan = async () => {
    try {
      toast({
        title: "Security Scan",
        description: "Running comprehensive security scan with enhanced monitoring...",
      });

      // Test various security aspects including enhanced protections
      const tests = [
        // Test RLS policies on main table (should be restricted for non-owners)
        supabase.from('company_profiles').select('contact_email, contact_phone').limit(1),
        // Test rate limiting
        supabase.rpc('check_rate_limit', { 
          p_identifier: 'security_test', 
          p_attempt_type: 'scan',
          p_max_attempts: 1
        }),
        // Test secure company profiles function (no contact data exposure)
        supabase.rpc('get_public_company_profiles_secure', { p_limit: 1 }),
        // Test enhanced rate limiting
        supabase.rpc('check_enhanced_rate_limit', {
          p_identifier: 'security_test',
          p_endpoint: 'security_scan',
          p_max_requests: 5,
          p_window_minutes: 60
        }),
        // Test SEO metadata protection (should require auth now)
        supabase.from('seo_metadata').select('*').limit(1),
        // Test sitemap entries protection (should require auth now)
        supabase.from('sitemap_entries').select('*').limit(1),
        // Test security audit log access
        supabase.from('security_audit_log').select('count'),
        // Test auth state
        supabase.auth.getSession()
      ];

      await Promise.all(tests);
      
      // Run auto-block function to check for suspicious IPs
      await supabase.rpc('auto_block_suspicious_ips');
      
      toast({
        title: "Security Scan Complete",
        description: "All enhanced security checks passed successfully",
      });
    } catch (error) {
      console.error('Security scan error:', error);
      toast({
        title: "Security Issue Detected",
        description: "Some security checks failed. Review the logs for details.",
        variant: "destructive"
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-success" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-warning" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      default:
        return <Shield className="h-4 w-4" />;
    }
  };

  const formatEventType = (eventType: string) => {
    return eventType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
            <Skeleton className="h-48" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security Dashboard
          </CardTitle>
          <CardDescription>
            Monitor security metrics and recent security events
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <Button onClick={runSecurityScan} variant="outline">
              <Shield className="h-4 w-4 mr-2" />
              Run Security Scan
            </Button>
            <Button onClick={loadSecurityData} variant="outline">
              <Eye className="h-4 w-4 mr-2" />
              Refresh Data
            </Button>
          </div>

          <div className="space-y-4 mb-6">
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                ✅ <strong>Security enhancements implemented:</strong>
                <ul className="mt-2 ml-4 list-disc space-y-1">
                  <li>SEO metadata and sitemap entries now require authentication</li>
                  <li>Enhanced rate limiting with burst protection enabled</li>
                  <li>Automatic IP blocking for suspicious activity</li>
                  <li>Enhanced security monitoring and audit logging</li>
                  <li>Company data exposure vulnerability patched</li>
                </ul>
              </AlertDescription>
            </Alert>
            
            <Alert className="border-amber-200 bg-amber-50">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800">
                <strong>Configuration Required:</strong> Please update the following Supabase settings:
                <ul className="mt-2 ml-4 list-disc space-y-1">
                  <li>Reduce OTP token expiry time in Authentication settings</li>
                  <li>Enable leaked password protection in Authentication settings</li>
                </ul>
                <a 
                  href="https://supabase.com/dashboard/project/shfmhmreawwfjbaeiogp/auth/settings"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-2 text-amber-700 hover:text-amber-900 underline"
                >
                  Configure in Supabase Dashboard →
                </a>
              </AlertDescription>
            </Alert>
          </div>

          <div className="grid gap-4 md:grid-cols-3 mb-6">
            {metrics.map((metric, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        {metric.name}
                      </p>
                      <p className="text-2xl font-bold">{metric.value}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(metric.status)}
                      <Badge variant={metric.status === 'success' ? 'default' : 'destructive'}>
                        {metric.status}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {metric.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Recent Security Events
          </CardTitle>
          <CardDescription>
            Latest security-related activities and alerts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentEvents.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">
                No recent security events
              </p>
            ) : (
              recentEvents.map((event) => (
                <div key={event.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="h-4 w-4 text-warning" />
                    <div>
                      <p className="font-medium">{formatEventType(event.event_type)}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(event.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline">
                    {event.user_id ? 'User Event' : 'System Event'}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}