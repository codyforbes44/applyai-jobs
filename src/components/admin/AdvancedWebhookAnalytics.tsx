import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
const sb = supabase as any;
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Activity, TrendingUp, Clock, AlertTriangle, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

interface WebhookAnalytic {
  id: string;
  webhook_id: string;
  event_type: string;
  response_time_ms: number | null;
  status_code: number | null;
  payload_size: number | null;
  success: boolean;
  error_message: string | null;
  created_at: string;
}

interface Webhook {
  id: string;
  name: string;
  webhook_url: string;
  trigger_event: string;
  is_active: boolean;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export function AdvancedWebhookAnalytics() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<WebhookAnalytic[]>([]);
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [selectedWebhook, setSelectedWebhook] = useState<string>('all');
  const [timeRange, setTimeRange] = useState<string>('24h');

  useEffect(() => {
    loadData();
  }, [selectedWebhook, timeRange]);

  const loadData = async () => {
    try {
      // Load webhooks
      const { data: webhooksData, error: webhooksError } = await sb
        .from('zapier_webhooks')
        .select('*')
        .order('created_at', { ascending: false });

      if (webhooksError) throw webhooksError;
      setWebhooks((webhooksData as Webhook[]) || []);

      // Calculate date range
      const now = new Date();
      const hoursBack = timeRange === '1h' ? 1 : timeRange === '24h' ? 24 : timeRange === '7d' ? 168 : 720;
      const startDate = new Date(now.getTime() - hoursBack * 60 * 60 * 1000);

      // Build query
      let query = sb
        .from('webhook_analytics')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: false });

      if (selectedWebhook !== 'all') {
        query = query.eq('webhook_id', selectedWebhook);
      }

      const { data: analyticsData, error: analyticsError } = await query;

      if (analyticsError) throw analyticsError;
      setAnalytics((analyticsData as WebhookAnalytic[]) || []);
    } catch (error) {
      console.error('Error loading analytics:', error);
      toast({
        title: "Error",
        description: "Failed to load webhook analytics",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getSuccessRate = () => {
    if (analytics.length === 0) return 0;
    const successCount = analytics.filter(a => a.success).length;
    return Math.round((successCount / analytics.length) * 100);
  };

  const getAverageResponseTime = () => {
    const validResponseTimes = analytics.filter(a => a.response_time_ms !== null);
    if (validResponseTimes.length === 0) return 0;
    const sum = validResponseTimes.reduce((acc, a) => acc + (a.response_time_ms || 0), 0);
    return Math.round(sum / validResponseTimes.length);
  };

  const getHourlyData = () => {
    const hourlyMap = new Map();
    
    analytics.forEach(analytic => {
      const hour = new Date(analytic.created_at).getHours();
      const key = `${hour}:00`;
      
      if (!hourlyMap.has(key)) {
        hourlyMap.set(key, { time: key, success: 0, failed: 0, total: 0 });
      }
      
      const data = hourlyMap.get(key);
      data.total += 1;
      if (analytic.success) {
        data.success += 1;
      } else {
        data.failed += 1;
      }
    });

    return Array.from(hourlyMap.values()).sort((a, b) => {
      const aHour = parseInt(a.time.split(':')[0]);
      const bHour = parseInt(b.time.split(':')[0]);
      return aHour - bHour;
    });
  };

  const getEventTypeData = () => {
    const eventMap = new Map();
    
    analytics.forEach(analytic => {
      const event = analytic.event_type;
      if (!eventMap.has(event)) {
        eventMap.set(event, { name: event, value: 0 });
      }
      eventMap.get(event).value += 1;
    });

    return Array.from(eventMap.values());
  };

  const getStatusCodeData = () => {
    const statusMap = new Map();
    
    analytics.forEach(analytic => {
      const status = analytic.status_code || 0;
      const category = status >= 200 && status < 300 ? '2xx Success' :
                     status >= 400 && status < 500 ? '4xx Client Error' :
                     status >= 500 ? '5xx Server Error' : 'Unknown';
      
      if (!statusMap.has(category)) {
        statusMap.set(category, { name: category, value: 0 });
      }
      statusMap.get(category).value += 1;
    });

    return Array.from(statusMap.values());
  };

  const getRecentErrors = () => {
    return analytics
      .filter(a => !a.success && a.error_message)
      .slice(0, 5);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Webhook Analytics</h2>
          <p className="text-muted-foreground">
            Monitor webhook performance and troubleshoot issues
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={selectedWebhook} onValueChange={setSelectedWebhook}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select webhook" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Webhooks</SelectItem>
              {webhooks.map(webhook => (
                <SelectItem key={webhook.id} value={webhook.id}>
                  {webhook.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1h">Last Hour</SelectItem>
              <SelectItem value="24h">Last 24h</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={loadData}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.length}</div>
            <p className="text-xs text-muted-foreground">
              In the selected time range
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getSuccessRate()}%</div>
            <p className="text-xs text-muted-foreground">
              {analytics.filter(a => a.success).length} successful requests
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getAverageResponseTime()}ms</div>
            <p className="text-xs text-muted-foreground">
              Average response time
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed Requests</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.filter(a => !a.success).length}</div>
            <p className="text-xs text-muted-foreground">
              Requests with errors
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Request Volume Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getHourlyData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="success" stackId="a" fill="#10b981" name="Success" />
                <Bar dataKey="failed" stackId="a" fill="#ef4444" name="Failed" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Events by Type</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={getEventTypeData()}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {getEventTypeData().map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Response Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={getStatusCodeData()}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {getStatusCodeData().map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              Recent Errors
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {getRecentErrors().length === 0 ? (
                <p className="text-sm text-muted-foreground">No recent errors</p>
              ) : (
                getRecentErrors().map((error, index) => (
                  <div key={index} className="p-3 bg-red-50 dark:bg-red-950 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="destructive">{error.status_code}</Badge>
                      <span className="text-sm font-medium">{error.event_type}</span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {error.error_message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(error.created_at).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
