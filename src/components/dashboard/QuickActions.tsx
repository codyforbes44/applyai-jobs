
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp,
  Briefcase, 
  Target, 
  BookOpen, 
  Users, 
  Brain, 
  Mic 
} from 'lucide-react';

export function QuickActions() {
  const navigate = useNavigate();

  const actions = [
    {
      title: 'Browse Jobs',
      description: 'Find your next opportunity',
      icon: Briefcase,
      path: '/jobs'
    },
    {
      title: 'Job Matches',
      description: 'AI-powered recommendations',
      icon: Target,
      path: '/recommendations'
    },
    {
      title: 'Interview Prep',
      description: 'Practice and improve',
      icon: BookOpen,
      path: '/interview-prep'
    },
    {
      title: 'Update Profile',
      description: 'Enhance your visibility',
      icon: Users,
      path: '/profile'
    },
    {
      title: 'AI Career Chat',
      description: 'Get personalized advice',
      icon: Brain,
      path: '/ai-chat'
    },
    {
      title: 'Voice Interview',
      description: 'Practice with AI',
      icon: Mic,
      path: '/live-interview/demo'
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Button 
                key={action.title}
                variant="outline" 
                className="h-auto p-4 justify-start"
                onClick={() => navigate(action.path)}
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-6 w-6 text-primary" />
                  <div className="text-left">
                    <div className="font-medium">{action.title}</div>
                    <div className="text-sm text-muted-foreground">{action.description}</div>
                  </div>
                </div>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
