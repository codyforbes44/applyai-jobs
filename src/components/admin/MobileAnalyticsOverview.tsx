import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, Clock, Target, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const MobileAnalyticsOverview = () => {
  // Fetch real application count
  const { data: applicationCount, isLoading: loadingApplications } = useQuery({
    queryKey: ['admin-application-count'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true });
      
      if (error) throw error;
      return count || 0;
    }
  });

  // Fetch real interview count
  const { data: interviewCount, isLoading: loadingInterviews } = useQuery({
    queryKey: ['admin-interview-count'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('interview_sessions')
        .select('*', { count: 'exact', head: true });
      
      if (error) throw error;
      return count || 0;
    }
  });

  // Fetch recent activity
  const { data: recentActivity, isLoading: loadingActivity } = useQuery({
    queryKey: ['admin-recent-activity'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('applications')
        .select('id, name, status, created_at, job_id')
        .order('created_at', { ascending: false })
        .limit(5);
      
      if (error) throw error;
      return data || [];
    }
  });

  const isLoading = loadingApplications || loadingInterviews || loadingActivity;

  const metrics = [
    {
      title: "Total Applications",
      value: applicationCount?.toString() || "0",
      icon: Users,
    },
    {
      title: "AI Interviews",
      value: interviewCount?.toString() || "0",
      icon: Clock,
    },
  ];

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hr ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-3">
        {metrics.map((metric, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <metric.icon className="h-4 w-4 text-primary" />
              </div>
              <div className="text-lg font-bold">{metric.value}</div>
              <div className="text-xs text-muted-foreground">{metric.title}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Recent Applications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentActivity && recentActivity.length > 0 ? (
            recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3 pb-3 border-b last:border-b-0 last:pb-0">
                <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{activity.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Status: {activity.status}
                  </p>
                  <p className="text-xs text-muted-foreground">{formatTimeAgo(activity.created_at)}</p>
                </div>
                <Badge variant="outline" className="text-xs capitalize">
                  {activity.status}
                </Badge>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No recent applications
            </p>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card className="bg-accent/20">
        <CardContent className="p-4">
          <h3 className="font-semibold text-sm mb-2">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-2">
            <button className="text-xs p-2 bg-background rounded text-left hover:bg-accent/50 transition-colors">
              Export Report
            </button>
            <button className="text-xs p-2 bg-background rounded text-left hover:bg-accent/50 transition-colors">
              View Details
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
