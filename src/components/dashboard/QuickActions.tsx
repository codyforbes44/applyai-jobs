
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
import { ResponsiveGrid, ResponsiveText } from '@/components/ui/responsive-components';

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
      title: 'Career Guide',
      description: 'Get career guidance',
      icon: Brain,
      path: '/guide'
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
      <CardHeader className="pb-3 sm:pb-6">
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          <ResponsiveText as="span" size="lg">Quick Actions</ResponsiveText>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ResponsiveGrid 
          cols={{ mobile: 1, tabletPortrait: 2, desktop: 2 }}
          gap="sm"
        >
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Button 
                key={action.title}
                variant="outline" 
                className="h-auto min-h-[64px] sm:min-h-[72px] p-3 sm:p-4 justify-start active:scale-[0.98] transition-transform"
                onClick={() => navigate(action.path)}
              >
                <div className="flex items-center gap-3 w-full">
                  <div className="p-2 bg-primary/10 rounded-lg flex-shrink-0">
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <div className="text-left min-w-0">
                    <div className="font-medium text-sm sm:text-base truncate">{action.title}</div>
                    <div className="text-xs sm:text-sm text-muted-foreground truncate">{action.description}</div>
                  </div>
                </div>
              </Button>
            );
          })}
        </ResponsiveGrid>
      </CardContent>
    </Card>
  );
}
