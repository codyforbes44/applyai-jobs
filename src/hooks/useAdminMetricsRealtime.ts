import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { RealtimeChannel } from '@supabase/supabase-js';

interface AdminMetrics {
  activeJobs: number;
  totalUsers: number;
  totalApplications: number;
  activeInterviews: number;
  securityAlerts: number;
  recentEvents: Array<{
    id: string;
    type: string;
    details: any;
    created_at: string;
  }>;
}

interface UseAdminMetricsRealtimeOptions {
  enabled?: boolean;
  refreshInterval?: number;
}

export const useAdminMetricsRealtime = ({
  enabled = true,
  refreshInterval = 30000
}: UseAdminMetricsRealtimeOptions = {}) => {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchMetrics = useCallback(async () => {
    try {
      // Fetch counts in parallel
      const [
        jobsResult,
        usersResult,
        applicationsResult,
        interviewsResult,
        alertsResult,
        eventsResult
      ] = await Promise.all([
        // Active jobs count
        supabase
          .from('jobs')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'active'),
        
        // Total users count (from profiles as proxy)
        supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true }),
        
        // Total applications
        supabase
          .from('applications')
          .select('*', { count: 'exact', head: true }),
        
        // Active interviews (scheduled or in progress)
        supabase
          .from('interview_sessions')
          .select('*', { count: 'exact', head: true })
          .in('status', ['scheduled', 'in_progress']),
        
        // Unacknowledged security alerts
        supabase
          .from('security_alerts')
          .select('*', { count: 'exact', head: true })
          .eq('resolved', false),
        
        // Recent security events
        supabase
          .from('security_events')
          .select('id, event_type, event_details, created_at')
          .order('created_at', { ascending: false })
          .limit(10)
      ]);

      setMetrics({
        activeJobs: jobsResult.count || 0,
        totalUsers: usersResult.count || 0,
        totalApplications: applicationsResult.count || 0,
        activeInterviews: interviewsResult.count || 0,
        securityAlerts: alertsResult.count || 0,
        recentEvents: (eventsResult.data || []).map(event => ({
          id: event.id,
          type: event.event_type,
          details: event.event_details,
          created_at: event.created_at
        }))
      });

      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      console.error('Error fetching admin metrics:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch metrics');
    } finally {
      setLoading(false);
    }
  }, []);

  // Set up Realtime subscriptions
  useEffect(() => {
    if (!enabled) return;

    let channels: RealtimeChannel[] = [];

    // Subscribe to security events for real-time updates
    const securityChannel = supabase
      .channel('admin-security-events')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'security_events'
        },
        (payload) => {
          console.log('New security event:', payload);
          setMetrics(prev => {
            if (!prev) return prev;
            return {
              ...prev,
              recentEvents: [
                {
                  id: payload.new.id,
                  type: payload.new.event_type,
                  details: payload.new.event_details,
                  created_at: payload.new.created_at
                },
                ...prev.recentEvents.slice(0, 9)
              ]
            };
          });
          setLastUpdated(new Date());
        }
      )
      .subscribe();

    channels.push(securityChannel);

    // Subscribe to security alerts
    const alertsChannel = supabase
      .channel('admin-security-alerts')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'security_alerts'
        },
        () => {
          // Refetch metrics when alerts change
          fetchMetrics();
        }
      )
      .subscribe();

    channels.push(alertsChannel);

    // Subscribe to applications for real-time count updates
    const applicationsChannel = supabase
      .channel('admin-applications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'applications'
        },
        () => {
          setMetrics(prev => {
            if (!prev) return prev;
            return {
              ...prev,
              totalApplications: prev.totalApplications + 1
            };
          });
          setLastUpdated(new Date());
        }
      )
      .subscribe();

    channels.push(applicationsChannel);

    // Initial fetch
    fetchMetrics();

    // Set up periodic refresh as backup
    const intervalId = setInterval(fetchMetrics, refreshInterval);

    return () => {
      channels.forEach(channel => {
        supabase.removeChannel(channel);
      });
      clearInterval(intervalId);
    };
  }, [enabled, fetchMetrics, refreshInterval]);

  return {
    metrics,
    loading,
    error,
    lastUpdated,
    refetch: fetchMetrics
  };
};
