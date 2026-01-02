
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Clock, Briefcase, Calendar, Mic, Brain, Sparkles, MessageSquare } from 'lucide-react';
import { ResponsiveText } from '@/components/ui/responsive-components';

interface ActivityItem {
  id: string;
  type: string;
  description: string;
  timestamp: string;
}

interface RecentActivityProps {
  activities: ActivityItem[];
}

export function RecentActivity({ activities }: RecentActivityProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'application': return <Briefcase className="h-4 w-4" />;
      case 'interview': return <Calendar className="h-4 w-4" />;
      case 'ai_interview': return <Mic className="h-4 w-4 text-blue-500" />;
      case 'ai_match': return <Brain className="h-4 w-4 text-purple-500" />;
      case 'voice_practice': return <Sparkles className="h-4 w-4 text-green-500" />;
      case 'recommendation': return <Clock className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  return (
    <Card>
      <CardHeader className="pb-3 sm:pb-6">
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          <ResponsiveText as="span" size="lg">Recent Activity</ResponsiveText>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2 sm:space-y-4">
          {activities.map((activity) => (
            <div 
              key={activity.id} 
              className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-lg bg-accent/50 active:bg-accent/70 transition-colors"
            >
              <div className="p-1.5 sm:p-2 bg-primary/10 rounded-full flex-shrink-0">
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-medium line-clamp-2">{activity.description}</p>
                <p className="text-xs text-muted-foreground">
                  {formatTimeAgo(activity.timestamp)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
