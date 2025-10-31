import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Users, TrendingUp, Activity, CheckCircle } from 'lucide-react';

interface UserIntegrationStats {
  total_installations: number;
  active_integrations: number;
  unique_users: number;
  popular_integrations: Array<{
    name: string;
    count: number;
  }>;
}

export function UserIntegrationsOverview() {
  const { toast } = useToast();
  const [stats, setStats] = useState<UserIntegrationStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      // Get total installations
      const { count: totalCount } = await supabase
        .from('user_integrations')
        .select('*', { count: 'exact', head: true });

      // Get active integrations
      const { count: activeCount } = await supabase
        .from('user_integrations')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);

      // Get unique users
      const { data: uniqueUsers } = await supabase
        .from('user_integrations')
        .select('user_id');
      
      const uniqueCount = new Set(uniqueUsers?.map(u => u.user_id) || []).size;

      // Get popular integrations
      const { data: userInts } = await supabase
        .from('user_integrations')
        .select('integration_id, integrations(name)');

      const integrationCounts = (userInts || []).reduce((acc: Record<string, number>, curr) => {
        const name = (curr as any).integrations?.name || 'Unknown';
        acc[name] = (acc[name] || 0) + 1;
        return acc;
      }, {});

      const popular = Object.entries(integrationCounts)
        .map(([name, count]) => ({ name, count: count as number }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      setStats({
        total_installations: totalCount || 0,
        active_integrations: activeCount || 0,
        unique_users: uniqueCount,
        popular_integrations: popular,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
      toast({
        title: 'Error',
        description: 'Failed to load integration statistics',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">User Integrations Overview</h2>
        <p className="text-muted-foreground">Monitor integration usage across the platform</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Installations</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.total_installations || 0}</div>
            <p className="text-xs text-muted-foreground">All time installations</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Integrations</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.active_integrations || 0}</div>
            <p className="text-xs text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unique Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.unique_users || 0}</div>
            <p className="text-xs text-muted-foreground">With integrations</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Adoption Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats && stats.unique_users > 0 
                ? ((stats.active_integrations / stats.unique_users).toFixed(1))
                : '0.0'}
            </div>
            <p className="text-xs text-muted-foreground">Avg per user</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Most Popular Integrations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats?.popular_integrations.map((integration, index) => (
              <div key={integration.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="w-8 h-8 flex items-center justify-center">
                    {index + 1}
                  </Badge>
                  <span className="font-medium">{integration.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{integration.count} users</Badge>
                </div>
              </div>
            ))}
            {(!stats?.popular_integrations || stats.popular_integrations.length === 0) && (
              <p className="text-center text-muted-foreground py-4">No integration data available</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
