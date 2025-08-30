
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, AlertCircle, Brain, Sparkles } from 'lucide-react';

interface Recommendation {
  id: string;
  title: string;
  score: number;
  company: string;
}

interface DashboardSidebarProps {
  profileCompletion: number;
  recommendations: Recommendation[];
}

export function DashboardSidebar({ profileCompletion, recommendations }: DashboardSidebarProps) {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Profile Completion */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Profile Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Completion</span>
              <span className="text-sm font-medium">{profileCompletion}%</span>
            </div>
            <Progress value={profileCompletion} className="h-2" />
            
            {profileCompletion < 100 && (
              <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                      Complete your profile
                    </p>
                    <p className="text-xs text-yellow-600 dark:text-yellow-300 mt-1">
                      A complete profile gets 3x more job matches
                    </p>
                  </div>
                </div>
                <Button 
                  size="sm" 
                  className="mt-3 w-full" 
                  onClick={() => navigate('/profile')}
                >
                  Complete Profile
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* AI Job Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recommendations.map((rec) => (
              <div key={rec.id} className="p-3 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium">{rec.title}</p>
                  <Badge variant="secondary">{rec.score}% match</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{rec.company}</p>
              </div>
            ))}
            <Button 
              size="sm" 
              className="w-full mt-3" 
              onClick={() => navigate('/recommendations')}
            >
              View All Recommendations
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* AI-Powered Tips & Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            AI Career Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                Voice Interview Tip
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
                Practice speaking clearly and at a moderate pace. Our AI analyzes speech patterns for better feedback.
              </p>
            </div>
            
            <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <p className="text-sm font-medium text-purple-800 dark:text-purple-200">
                AI Matching Boost
              </p>
              <p className="text-xs text-purple-600 dark:text-purple-300 mt-1">
                Add technical skills with proficiency levels to improve AI job matching accuracy.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
