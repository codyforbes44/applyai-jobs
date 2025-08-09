import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, Clock, Target } from "lucide-react";

export const MobileAnalyticsOverview = () => {
  const metrics = [
    {
      title: "Total Applications",
      value: "1,234",
      change: "+12%",
      icon: Users,
      positive: true
    },
    {
      title: "Avg Processing Time",
      value: "2.3 days",
      change: "-0.5 days",
      icon: Clock,
      positive: true
    },
    {
      title: "Review Rate",
      value: "87%",
      change: "+5%",
      icon: Target,
      positive: true
    },
    {
      title: "Growth",
      value: "156%",
      change: "+23%",
      icon: TrendingUp,
      positive: true
    }
  ];

  const recentActivity = [
    {
      action: "Application reviewed",
      candidate: "John Smith",
      job: "Software Engineer",
      time: "2 min ago",
      score: 92
    },
    {
      action: "New application received",
      candidate: "Sarah Johnson",
      job: "Product Manager",
      time: "5 min ago",
      score: null
    },
    {
      action: "Job posting created",
      candidate: "HR Team",
      job: "Data Analyst",
      time: "1 hour ago",
      score: null
    }
  ];

  return (
    <div className="space-y-4">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-3">
        {metrics.map((metric, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <metric.icon className="h-4 w-4 text-primary" />
                <Badge variant={metric.positive ? "default" : "secondary"} className="text-xs">
                  {metric.change}
                </Badge>
              </div>
              <div className="text-lg font-bold">{metric.value}</div>
              <div className="text-xs text-muted-foreground">{metric.title}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Performance Chart Placeholder */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Application Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-32 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg flex items-center justify-center">
            <p className="text-sm text-muted-foreground">Performance chart placeholder</p>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentActivity.map((activity, index) => (
            <div key={index} className="flex items-start gap-3 pb-3 border-b last:border-b-0 last:pb-0">
              <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{activity.action}</p>
                <p className="text-xs text-muted-foreground">
                  {activity.candidate} • {activity.job}
                </p>
                <p className="text-xs text-muted-foreground">{activity.time}</p>
              </div>
              {activity.score && (
                <Badge variant="outline" className="text-xs">
                  {activity.score}%
                </Badge>
              )}
            </div>
          ))}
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