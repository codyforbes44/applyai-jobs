import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { 
  TrendingUp, 
  Calendar, 
  Trophy, 
  Target, 
  Clock,
  BarChart3,
  CheckCircle,
  Star
} from 'lucide-react';

interface PrepStats {
  totalSessions: number;
  totalQuestions: number;
  averageScore: number;
  totalTime: number;
  moduleBreakdown: Record<string, number>;
  recentSessions: any[];
  weeklyProgress: number[];
  achievements: string[];
}

export default function PrepProgress() {
  const { user } = useAuth();
  const [stats, setStats] = useState<PrepStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadPrepStats();
    }
  }, [user]);

  const loadPrepStats = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('interview_preparation')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const prepData = data || [];
      
      // Calculate statistics
      const totalSessions = prepData.filter(d => d.preparation_type.startsWith('mock_')).length;
      const moduleBreakdown: Record<string, number> = {};
      let totalQuestions = 0;
      let totalScore = 0;
      let totalTime = 0;
      let sessionCount = 0;

      // Process each preparation entry
      prepData.forEach(prep => {
        const moduleType = prep.preparation_type.replace('mock_', '');
        moduleBreakdown[moduleType] = (moduleBreakdown[moduleType] || 0) + 1;

        if (prep.content && typeof prep.content === 'object' && 'session_stats' in prep.content) {
          const sessionStats = (prep.content as any).session_stats;
          totalQuestions += sessionStats?.completedQuestions || 0;
          totalTime += sessionStats?.duration || 0;
          
          if (sessionStats?.completionRate) {
            totalScore += sessionStats.completionRate;
            sessionCount++;
          }
        }
      });

      // Calculate weekly progress (last 7 days)
      const weeklyProgress = calculateWeeklyProgress(prepData);
      
      // Generate achievements
      const achievements = generateAchievements(prepData, totalSessions, totalQuestions);

      const calculatedStats: PrepStats = {
        totalSessions,
        totalQuestions,
        averageScore: sessionCount > 0 ? Math.round(totalScore / sessionCount) : 0,
        totalTime,
        moduleBreakdown,
        recentSessions: prepData.slice(0, 5),
        weeklyProgress,
        achievements,
      };

      setStats(calculatedStats);
    } catch (error) {
      console.error('Error loading prep stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateWeeklyProgress = (data: any[]) => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toDateString();
    }).reverse();

    return last7Days.map(dateStr => {
      return data.filter(prep => {
        const prepDate = new Date(prep.created_at).toDateString();
        return prepDate === dateStr;
      }).length;
    });
  };

  const generateAchievements = (data: any[], sessions: number, questions: number) => {
    const achievements: string[] = [];
    
    if (sessions >= 1) achievements.push("First Steps");
    if (sessions >= 5) achievements.push("Practice Makes Perfect");
    if (sessions >= 10) achievements.push("Interview Pro");
    if (questions >= 50) achievements.push("Question Master");
    if (questions >= 100) achievements.push("Preparation Expert");
    
    const hasAllModules = Object.keys(data.reduce((acc, d) => {
      const type = d.preparation_type.replace('mock_', '');
      acc[type] = true;
      return acc;
    }, {})).length >= 4;
    
    if (hasAllModules) achievements.push("Well Rounded");

    return achievements;
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        </CardContent>
      </Card>
    );
  }

  if (!stats) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Start Your Preparation Journey</h3>
          <p className="text-muted-foreground mb-4">
            Complete your first practice session to see your progress here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Trophy className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{stats.totalSessions}</div>
            <div className="text-xs text-muted-foreground">Mock Interviews</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Target className="h-8 w-8 text-blue-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{stats.totalQuestions}</div>
            <div className="text-xs text-muted-foreground">Questions Answered</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <BarChart3 className="h-8 w-8 text-green-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{stats.averageScore}%</div>
            <div className="text-xs text-muted-foreground">Average Score</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="h-8 w-8 text-purple-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{formatTime(stats.totalTime)}</div>
            <div className="text-xs text-muted-foreground">Practice Time</div>
          </CardContent>
        </Card>
      </div>

      {/* Module Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Module Progress
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(stats.moduleBreakdown).map(([module, count]) => (
            <div key={module} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="capitalize font-medium">{module.replace('_', ' ')}</span>
                <span className="text-sm text-muted-foreground">{count} sessions</span>
              </div>
              <Progress 
                value={(count / Math.max(...Object.values(stats.moduleBreakdown))) * 100} 
                className="h-2" 
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Weekly Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Weekly Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-between h-20 gap-2">
            {stats.weeklyProgress.map((count, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div 
                  className="w-full bg-primary/20 rounded-t flex items-end justify-center"
                  style={{ height: `${Math.max((count / Math.max(...stats.weeklyProgress, 1)) * 60, 8)}px` }}
                >
                  {count > 0 && (
                    <div className="bg-primary rounded-t w-full h-full flex items-end justify-center">
                      <span className="text-xs text-primary-foreground pb-1">{count}</span>
                    </div>
                  )}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {new Date(Date.now() - (6 - index) * 24 * 60 * 60 * 1000).toLocaleDateString('en', { weekday: 'short' })}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      {stats.achievements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {stats.achievements.map((achievement, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                  <Trophy className="h-3 w-3" />
                  {achievement}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Sessions */}
      {stats.recentSessions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Recent Sessions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.recentSessions.map((session, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-accent/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <div>
                    <div className="font-medium capitalize">
                      {session.preparation_type.replace('mock_', '').replace('_', ' ')} Practice
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(session.created_at).toLocaleDateString('en', { 
                        month: 'short', 
                        day: 'numeric', 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                  </div>
                </div>
                <Badge variant={session.progress === 100 ? "default" : "secondary"}>
                  {session.progress}%
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}