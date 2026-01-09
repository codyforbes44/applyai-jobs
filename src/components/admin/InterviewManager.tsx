import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { createComponentLogger } from '@/utils/logger';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Calendar, 
  Clock, 
  User, 
  Video, 
  Search, 
  Filter,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

const logger = createComponentLogger('InterviewManager');

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline';

interface IconComponent {
  className?: string;
}

interface Interview {
  id: string;
  job_id: string;
  user_id: string;
  scheduled_at: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'in_progress';
  interview_type: 'initial' | 'technical' | 'final';
  notes?: string;
  score?: number;
  created_at: string;
  jobs: {
    title: string;
    company: string;
  };
  profiles: {
    full_name: string;
    email: string;
  };
}

export default function InterviewManager() {
  const { toast } = useToast();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    loadInterviews();
  }, []);

  const loadInterviews = async () => {
    try {
      const { data: interviewsData, error } = await supabase
        .from('interviews')
        .select(`
          id,
          job_id,
          user_id,
          scheduled_at,
          status,
          interview_type,
          notes,
          score,
          created_at
        `)
        .order('scheduled_at', { ascending: true });

      if (error) {
        logger.error('Error loading interviews', { error });
        throw error;
      }

      // Get related job and profile data separately
      const interviewsWithRelations = await Promise.all(
        (interviewsData || []).map(async (interview) => {
          const [jobResult, profileResult] = await Promise.all([
            supabase.from('jobs').select('title, company').eq('id', interview.job_id).single(),
            supabase.from('profiles').select('full_name, email').eq('user_id', interview.user_id).single()
          ]);

          return {
            ...interview,
            jobs: jobResult.data || { title: 'Unknown Job', company: 'Unknown Company' },
            profiles: profileResult.data || { full_name: 'Unknown User', email: 'unknown@email.com' }
          };
        })
      );

      setInterviews(interviewsWithRelations as Interview[]);
    } catch (error) {
      logger.error('Error loading interviews', { error });
      toast({
        title: "Error",
        description: "Failed to load interviews",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateInterviewStatus = async (interviewId: string, status: string) => {
    try {
      const updateData: any = { 
        status, 
        updated_at: new Date().toISOString() 
      };
      
      // Explicitly set completed_at when marking as completed
      if (status === 'completed') {
        updateData.completed_at = new Date().toISOString();
      }
      
      const { error } = await supabase
        .from('interviews')
        .update(updateData)
        .eq('id', interviewId);

      if (error) {
        console.error('Error updating interview:', error);
        throw error;
      }

      // Update local state
      setInterviews(prev => 
        prev.map(interview => 
          interview.id === interviewId 
            ? { ...interview, status: status as any }
            : interview
        )
      );

      toast({
        title: "Success",
        description: "Interview status updated successfully",
      });
    } catch (error) {
      console.error('Error updating interview:', error);
      toast({
        title: "Error",
        description: "Failed to update interview status",
        variant: "destructive",
      });
    }
  };

  const filteredInterviews = interviews.filter(interview => {
    const matchesSearch = 
      interview.jobs.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      interview.jobs.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      interview.profiles.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      interview.profiles.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || interview.status === statusFilter;
    const matchesType = typeFilter === 'all' || interview.interview_type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: BadgeVariant; icon: React.ComponentType<IconComponent> }> = {
      scheduled: { variant: 'default', icon: Clock },
      in_progress: { variant: 'secondary', icon: Video },
      completed: { variant: 'default', icon: CheckCircle },
      cancelled: { variant: 'destructive', icon: XCircle }
    };

    const { variant, icon: Icon } = variants[status] || variants.scheduled;
    
    return (
      <Badge variant={variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      initial: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
      technical: 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300',
      final: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
    };

    return (
      <Badge variant="outline" className={colors[type] || colors.initial}>
        {type} interview
      </Badge>
    );
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getInterviewStats = () => {
    const total = interviews.length;
    const scheduled = interviews.filter(i => i.status === 'scheduled').length;
    const completed = interviews.filter(i => i.status === 'completed').length;
    const cancelled = interviews.filter(i => i.status === 'cancelled').length;

    return { total, scheduled, completed, cancelled };
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-4 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const stats = getInterviewStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Interview Management</h2>
          <p className="text-muted-foreground">Manage and track all interviews</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{stats.total}</div>
            <div className="text-sm text-muted-foreground">Total Interviews</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.scheduled}</div>
            <div className="text-sm text-muted-foreground">Scheduled</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
            <div className="text-sm text-muted-foreground">Completed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{stats.cancelled}</div>
            <div className="text-sm text-muted-foreground">Cancelled</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search interviews..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="initial">Initial</SelectItem>
                <SelectItem value="technical">Technical</SelectItem>
                <SelectItem value="final">Final</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Interview List */}
      <Card>
        <CardHeader>
          <CardTitle>Interviews ({filteredInterviews.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredInterviews.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No interviews found matching your criteria</p>
              </div>
            ) : (
              filteredInterviews.map((interview) => (
                <div 
                  key={interview.id} 
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-medium">{interview.jobs.title}</h3>
                      {getStatusBadge(interview.status)}
                      {getTypeBadge(interview.interview_type)}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        {interview.profiles.full_name}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDateTime(interview.scheduled_at)}
                      </div>
                      <span>at {interview.jobs.company}</span>
                    </div>
                    {interview.score && (
                      <div className="mt-2">
                        <span className="text-sm text-muted-foreground">Score: </span>
                        <Badge variant="outline">{interview.score}%</Badge>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {interview.status === 'scheduled' && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateInterviewStatus(interview.id, 'in_progress')}
                        >
                          Start
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateInterviewStatus(interview.id, 'cancelled')}
                        >
                          Cancel
                        </Button>
                      </>
                    )}
                    {interview.status === 'in_progress' && (
                      <Button
                        size="sm"
                        onClick={() => updateInterviewStatus(interview.id, 'completed')}
                      >
                        Complete
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}