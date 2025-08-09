import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { AIService } from '@/utils/aiService';
import Layout from '@/components/Layout';
import { 
  Target, 
  Star, 
  MapPin, 
  Building2, 
  DollarSign, 
  RefreshCw, 
  Filter,
  Bookmark,
  BookmarkCheck,
  Heart,
  Share2,
  ExternalLink,
  TrendingUp,
  Award,
  CheckCircle,
  XCircle,
  Eye,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';

interface JobRecommendation {
  id: string;
  job_id: string;
  match_score: number;
  reasons: string[];
  created_at: string;
  jobs: any;
  bookmarked?: boolean;
  feedback?: 'liked' | 'disliked' | null;
  viewed?: boolean;
}

export default function Recommendations() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [recommendations, setRecommendations] = useState<JobRecommendation[]>([]);
  const [filteredRecommendations, setFilteredRecommendations] = useState<JobRecommendation[]>([]);
  const [sortBy, setSortBy] = useState<string>('match_score');
  const [filterBy, setFilterBy] = useState<string>('all');
  const [bookmarkedJobs, setBookmarkedJobs] = useState<Set<string>>(new Set());
  const [jobFeedback, setJobFeedback] = useState<Record<string, 'liked' | 'disliked'>>({});
  const [viewedJobs, setViewedJobs] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }

    if (user) {
      loadRecommendations();
      loadUserPreferences();
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    filterAndSortRecommendations();
  }, [recommendations, sortBy, filterBy, bookmarkedJobs, jobFeedback, viewedJobs]);

  const loadUserPreferences = async () => {
    if (!user) return;

    try {
      // Load bookmarked jobs (mock data for now)
      const bookmarked = new Set(['job-1', 'job-2']); // In real app, fetch from user_preferences table
      setBookmarkedJobs(bookmarked);

      // Load job feedback (mock data for now)
      const feedback = { 'job-1': 'liked' as const, 'job-3': 'disliked' as const };
      setJobFeedback(feedback);

      // Load viewed jobs (mock data for now)
      const viewed = new Set(['job-1', 'job-2', 'job-3']);
      setViewedJobs(viewed);
    } catch (error) {
      console.error('Error loading user preferences:', error);
    }
  };

  const loadRecommendations = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('job_recommendations')
        .select('*, jobs!inner(*)')
        .eq('user_id', user.id)
        .order('match_score', { ascending: false });

      if (error) throw error;

      const recommendationsWithMetadata = (data || []).map(rec => ({
        ...rec,
        bookmarked: bookmarkedJobs.has(rec.job_id),
        feedback: jobFeedback[rec.job_id] || null,
        viewed: viewedJobs.has(rec.job_id)
      }));

      setRecommendations(recommendationsWithMetadata);
    } catch (error) {
      console.error('Error loading recommendations:', error);
      toast({
        title: "Error",
        description: "Failed to load recommendations",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortRecommendations = () => {
    let filtered = [...recommendations];

    // Apply filters
    switch (filterBy) {
      case 'bookmarked':
        filtered = filtered.filter(rec => bookmarkedJobs.has(rec.job_id));
        break;
      case 'high_match':
        filtered = filtered.filter(rec => rec.match_score >= 80);
        break;
      case 'new':
        filtered = filtered.filter(rec => !viewedJobs.has(rec.job_id));
        break;
      case 'liked':
        filtered = filtered.filter(rec => jobFeedback[rec.job_id] === 'liked');
        break;
      default:
        // Show all
        break;
    }

    // Apply sorting
    switch (sortBy) {
      case 'match_score':
        filtered.sort((a, b) => b.match_score - a.match_score);
        break;
      case 'date':
        filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case 'company':
        filtered.sort((a, b) => a.jobs.company.localeCompare(b.jobs.company));
        break;
      case 'location':
        filtered.sort((a, b) => a.jobs.location.localeCompare(b.jobs.location));
        break;
      default:
        break;
    }

    setFilteredRecommendations(filtered);
  };

  const generateRecommendations = async () => {
    if (!user) return;

    setGenerating(true);
    try {
      // Get user profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (profileError) throw profileError;

      if (!profile) {
        toast({
          title: "Profile Required",
          description: "Please complete your profile first to get personalized recommendations.",
          variant: "destructive",
        });
        navigate('/profile');
        return;
      }

      // Get all active jobs
      const { data: jobs, error: jobsError } = await supabase
        .from('jobs')
        .select('*')
        .eq('status', 'active');

      if (jobsError) throw jobsError;

      if (!jobs || jobs.length === 0) {
        toast({
          title: "No Jobs Available",
          description: "There are no active jobs to recommend at the moment.",
        });
        return;
      }

      // Clear existing recommendations
      const { error: deleteError } = await supabase
        .from('job_recommendations')
        .delete()
        .eq('user_id', user.id);

      if (deleteError) throw deleteError;

      // Generate recommendations for each job
      const newRecommendations = [];
      for (const job of jobs) {
        try {
          const candidateProfile = {
            skills: profile.skills || [],
            experience_level: profile.experience_level,
            preferred_location: profile.preferred_location,
            role_preferences: profile.role_preferences || [],
            bio: profile.bio,
          };

          const jobRequirements = {
            title: job.title,
            company: job.company,
            location: job.location,
            job_type: job.job_type,
            description: job.description,
            requirements: job.requirements || [],
            benefits: job.benefits || [],
          };

          const matchResult = await AIService.performJobMatch(candidateProfile, jobRequirements);
          
          if (matchResult.overallMatch >= 30) { // Only recommend jobs with 30%+ match
            newRecommendations.push({
              user_id: user.id,
              job_id: job.id,
              match_score: Math.round(matchResult.overallMatch),
              reasons: matchResult.keyInsights || [],
            });
          }
        } catch (error) {
          console.error(`Error matching job ${job.id}:`, error);
        }
      }

      // Insert new recommendations
      if (newRecommendations.length > 0) {
        const { error: insertError } = await supabase
          .from('job_recommendations')
          .insert(newRecommendations);

        if (insertError) throw insertError;

        toast({
          title: "Success",
          description: `Generated ${newRecommendations.length} personalized job recommendations!`,
        });
      } else {
        toast({
          title: "No Matches",
          description: "We couldn't find any suitable job matches at the moment. Try updating your profile.",
        });
      }

      // Reload recommendations
      await loadRecommendations();
    } catch (error) {
      console.error('Error generating recommendations:', error);
      toast({
        title: "Error",
        description: "Failed to generate recommendations. Please try again.",
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleBookmark = async (jobId: string) => {
    const newBookmarked = new Set(bookmarkedJobs);
    if (newBookmarked.has(jobId)) {
      newBookmarked.delete(jobId);
      toast({ title: "Removed from bookmarks" });
    } else {
      newBookmarked.add(jobId);
      toast({ title: "Added to bookmarks" });
    }
    setBookmarkedJobs(newBookmarked);
    // In real app: sync with database
  };

  const handleFeedback = async (jobId: string, feedback: 'liked' | 'disliked') => {
    const newFeedback = { ...jobFeedback };
    if (newFeedback[jobId] === feedback) {
      delete newFeedback[jobId];
    } else {
      newFeedback[jobId] = feedback;
    }
    setJobFeedback(newFeedback);
    
    toast({
      title: feedback === 'liked' ? "Thanks for the feedback!" : "We'll improve our recommendations",
      description: feedback === 'liked' ? "We'll find more jobs like this" : "This helps us learn your preferences"
    });
    // In real app: sync with database and improve AI recommendations
  };

  const handleViewJob = (jobId: string) => {
    const newViewed = new Set(viewedJobs);
    newViewed.add(jobId);
    setViewedJobs(newViewed);
    // In real app: track job view analytics
  };

  const handleApply = (jobId: string) => {
    handleViewJob(jobId);
    navigate(`/interview/${jobId}`);
  };

  const handleShareJob = async (job: any) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${job.title} at ${job.company}`,
          text: `Check out this job opportunity: ${job.title} at ${job.company}`,
          url: window.location.href
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback to clipboard
      await navigator.clipboard.writeText(`${job.title} at ${job.company} - ${window.location.href}`);
      toast({ title: "Link copied to clipboard" });
    }
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-orange-600';
  };

  const getMatchScoreBadge = (score: number) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    if (score >= 40) return 'Fair Match';
    return 'Potential Match';
  };

  const getMatchScoreIcon = (score: number) => {
    if (score >= 80) return <Award className="h-4 w-4" />;
    if (score >= 60) return <CheckCircle className="h-4 w-4" />;
    if (score >= 40) return <TrendingUp className="h-4 w-4" />;
    return <Target className="h-4 w-4" />;
  };

  const getRecommendationStats = () => {
    const total = recommendations.length;
    const highMatch = recommendations.filter(r => r.match_score >= 80).length;
    const bookmarked = recommendations.filter(r => bookmarkedJobs.has(r.job_id)).length;
    const viewed = recommendations.filter(r => viewedJobs.has(r.job_id)).length;
    
    return { total, highMatch, bookmarked, viewed };
  };

  if (authLoading || loading) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </div>
      </Layout>
    );
  }


  const stats = getRecommendationStats();

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">Job Recommendations</h1>
                <p className="text-muted-foreground">AI-powered job matches based on your profile</p>
              </div>
            </div>
            <Button onClick={generateRecommendations} disabled={generating} size="lg">
              <RefreshCw className={`h-4 w-4 mr-2 ${generating ? 'animate-spin' : ''}`} />
              {generating ? 'Generating...' : 'Generate New'}
            </Button>
          </div>

          {/* Stats Cards */}
          {recommendations.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-primary">{stats.total}</div>
                  <div className="text-sm text-muted-foreground">Total Jobs</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">{stats.highMatch}</div>
                  <div className="text-sm text-muted-foreground">High Matches</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">{stats.bookmarked}</div>
                  <div className="text-sm text-muted-foreground">Bookmarked</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-purple-600">{stats.viewed}</div>
                  <div className="text-sm text-muted-foreground">Viewed</div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Filters and Sorting */}
          {recommendations.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between p-4 bg-accent/20 rounded-lg">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Filter:</span>
                <Select value={filterBy} onValueChange={setFilterBy}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Jobs</SelectItem>
                    <SelectItem value="high_match">High Match (80%+)</SelectItem>
                    <SelectItem value="bookmarked">Bookmarked</SelectItem>
                    <SelectItem value="new">New (Not Viewed)</SelectItem>
                    <SelectItem value="liked">Liked</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Sort by:</span>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="match_score">Match Score</SelectItem>
                    <SelectItem value="date">Date Added</SelectItem>
                    <SelectItem value="company">Company</SelectItem>
                    <SelectItem value="location">Location</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        {recommendations.length === 0 ? (
          <Card className="text-center py-16">
            <CardContent>
              <Target className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Recommendations Yet</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Click "Generate New" to get AI-powered job recommendations based on your profile and preferences.
              </p>
              <Button onClick={generateRecommendations} disabled={generating}>
                <RefreshCw className={`h-4 w-4 mr-2 ${generating ? 'animate-spin' : ''}`} />
                {generating ? 'Generating...' : 'Generate Recommendations'}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="grid" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="grid">Grid View</TabsTrigger>
              <TabsTrigger value="list">List View</TabsTrigger>
            </TabsList>

            <TabsContent value="grid">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredRecommendations.map((recommendation) => (
                  <Card key={recommendation.id} className="hover:shadow-lg transition-all duration-200 border-l-4 border-l-primary/20">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <CardTitle className="text-lg">{recommendation.jobs.title}</CardTitle>
                            {!viewedJobs.has(recommendation.job_id) && (
                              <Badge variant="secondary" className="text-xs">New</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                            <div className="flex items-center gap-1">
                              <Building2 className="h-4 w-4" />
                              {recommendation.jobs.company}
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {recommendation.jobs.location}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleBookmark(recommendation.job_id)}
                            className="p-2"
                          >
                            {bookmarkedJobs.has(recommendation.job_id) ? (
                              <BookmarkCheck className="h-4 w-4 text-blue-600" />
                            ) : (
                              <Bookmark className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleShareJob(recommendation.jobs)}
                            className="p-2"
                          >
                            <Share2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      {/* Match Score */}
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          {getMatchScoreIcon(recommendation.match_score)}
                          <span className={`font-bold text-lg ${getMatchScoreColor(recommendation.match_score)}`}>
                            {recommendation.match_score}%
                          </span>
                        </div>
                        <Badge variant="outline" className={getMatchScoreColor(recommendation.match_score)}>
                          {getMatchScoreBadge(recommendation.match_score)}
                        </Badge>
                        <Progress value={recommendation.match_score} className="flex-1 h-2" />
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {recommendation.jobs.description}
                      </p>

                      {/* Job Details */}
                      <div className="flex items-center gap-4 text-sm">
                        <Badge variant="secondary">{recommendation.jobs.job_type}</Badge>
                        {recommendation.jobs.salary_range && (
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <DollarSign className="h-4 w-4" />
                            {recommendation.jobs.salary_range}
                          </div>
                        )}
                      </div>

                      {/* Match Reasons */}
                      {recommendation.reasons.length > 0 && (
                        <div>
                          <h4 className="font-medium text-sm mb-2">Why this matches you:</h4>
                          <ul className="space-y-1 text-sm text-muted-foreground">
                            {recommendation.reasons.slice(0, 2).map((reason, index) => (
                              <li key={index} className="flex items-start gap-2">
                                <CheckCircle className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                                {reason}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleFeedback(recommendation.job_id, 'liked')}
                            className={`p-2 ${jobFeedback[recommendation.job_id] === 'liked' ? 'text-green-600' : ''}`}
                          >
                            <ThumbsUp className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleFeedback(recommendation.job_id, 'disliked')}
                            className={`p-2 ${jobFeedback[recommendation.job_id] === 'disliked' ? 'text-red-600' : ''}`}
                          >
                            <ThumbsDown className="h-4 w-4" />
                          </Button>
                          {viewedJobs.has(recommendation.job_id) && (
                            <Badge variant="outline" className="text-xs">
                              <Eye className="h-3 w-3 mr-1" />
                              Viewed
                            </Badge>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewJob(recommendation.job_id)}
                          >
                            <ExternalLink className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleApply(recommendation.jobs.id)}
                          >
                            Apply Now
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="list">
              <div className="space-y-4">
                {filteredRecommendations.map((recommendation) => (
                  <Card key={recommendation.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-semibold">{recommendation.jobs.title}</h3>
                            <div className="flex items-center gap-2">
                              {getMatchScoreIcon(recommendation.match_score)}
                              <span className={`font-bold ${getMatchScoreColor(recommendation.match_score)}`}>
                                {recommendation.match_score}%
                              </span>
                            </div>
                            <Badge variant="outline" className={getMatchScoreColor(recommendation.match_score)}>
                              {getMatchScoreBadge(recommendation.match_score)}
                            </Badge>
                            {!viewedJobs.has(recommendation.job_id) && (
                              <Badge variant="secondary">New</Badge>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-6 text-sm text-muted-foreground mb-3">
                            <div className="flex items-center gap-1">
                              <Building2 className="h-4 w-4" />
                              {recommendation.jobs.company}
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {recommendation.jobs.location}
                            </div>
                            <Badge variant="secondary">{recommendation.jobs.job_type}</Badge>
                            {recommendation.jobs.salary_range && (
                              <div className="flex items-center gap-1">
                                <DollarSign className="h-4 w-4" />
                                {recommendation.jobs.salary_range}
                              </div>
                            )}
                          </div>

                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                            {recommendation.jobs.description}
                          </p>

                          {recommendation.reasons.length > 0 && (
                            <div className="mb-4">
                              <span className="text-sm font-medium">Key matches: </span>
                              <span className="text-sm text-muted-foreground">
                                {recommendation.reasons.slice(0, 3).join(' • ')}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 ml-6">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleBookmark(recommendation.job_id)}
                          >
                            {bookmarkedJobs.has(recommendation.job_id) ? (
                              <BookmarkCheck className="h-4 w-4 text-blue-600" />
                            ) : (
                              <Bookmark className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewJob(recommendation.job_id)}
                          >
                            View Details
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleApply(recommendation.jobs.id)}
                          >
                            Apply Now
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </Layout>
  );
}