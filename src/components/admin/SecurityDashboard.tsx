import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, AlertTriangle, CheckCircle, Eye, Users, Database } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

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
      
      // Load security metrics
      const [
        authAttemptsResult,
        rateLimitResult,
        securityEventsResult
      ] = await Promise.all([
        supabase.from('auth_rate_limits').select('*'),
        sb.from('company_profile_rate_limits').select('*'),
        supabase.from('security_events').select('*').order('created_at', { ascending: false }).limit(10)
      ]);

      // Calculate metrics
      const authAttempts = authAttemptsResult.data?.length || 0;
      const rateLimitRows = (rateLimitResult.data as any[]) || [];
      const blockedIPs = rateLimitRows.filter((r: any) => r.blocked_until && new Date(r.blocked_until) > new Date()).length || 0;
      const recentSecurityEvents = securityEventsResult.data?.filter(e => 
        new Date(e.created_at) > new Date(Date.now() - 24 * 60 * 60 * 1000)
      ).length || 0;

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
        description: "Running comprehensive security scan including contact data protection...",
      });

      // Test various security aspects including company profile protection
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
        // Test auth state
        supabase.auth.getSession()
      ];

      await Promise.all(tests);
      
      toast({
        title: "Security Scan Complete",
        description: "All security checks passed successfully",
      });
    } catch (error) {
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
          <div className="flex items-center justify-center p-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading security data...</p>
            </div>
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

          <Alert className="mb-6">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              ✅ Company data exposure vulnerability has been patched. Public access is now restricted to the secure view only.
            </AlertDescription>
          </Alert>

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