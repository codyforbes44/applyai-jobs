import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { AIService } from '@/utils/aiService';
import Layout from '@/components/Layout';
import { Target, Star, MapPin, Building2, DollarSign, RefreshCw } from 'lucide-react';

interface JobRecommendation {
  id: string;
  job_id: string;
  match_score: number;
  reasons: string[];
  created_at: string;
  jobs: any;
}

export default function Recommendations() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [recommendations, setRecommendations] = useState<JobRecommendation[]>([]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }

    if (user) {
      loadRecommendations();
    }
  }, [user, authLoading, navigate]);

  const loadRecommendations = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('job_recommendations')
        .select('*, jobs!inner(*)')
        .eq('user_id', user.id)
        .order('match_score', { ascending: false });

      if (error) throw error;

      setRecommendations(data || []);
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

  const handleApply = (jobId: string) => {
    navigate(`/interview/${jobId}`);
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

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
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
        </div>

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
          <div className="space-y-6">
            {recommendations.map((recommendation) => (
              <Card key={recommendation.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CardTitle className="text-xl">{recommendation.jobs.title}</CardTitle>
                        <div className="flex items-center gap-2">
                          <Star className={`h-4 w-4 ${getMatchScoreColor(recommendation.match_score)}`} />
                          <span className={`font-bold ${getMatchScoreColor(recommendation.match_score)}`}>
                            {recommendation.match_score}%
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                        <div className="flex items-center gap-1">
                          <Building2 className="h-4 w-4" />
                          {recommendation.jobs.company}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {recommendation.jobs.location}
                        </div>
                        {recommendation.jobs.salary_range && (
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4" />
                            {recommendation.jobs.salary_range}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mb-3">
                        <Badge variant="secondary">{recommendation.jobs.job_type}</Badge>
                        <Badge variant="outline" className={getMatchScoreColor(recommendation.match_score)}>
                          {getMatchScoreBadge(recommendation.match_score)}
                        </Badge>
                      </div>
                    </div>
                    <Button onClick={() => handleApply(recommendation.jobs.id)}>
                      Apply Now
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {recommendation.jobs.description}
                    </p>
                    
                    {recommendation.reasons.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">Why this job matches you:</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          {recommendation.reasons.slice(0, 3).map((reason, index) => (
                            <li key={index}>{reason}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {recommendation.jobs.requirements && recommendation.jobs.requirements.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">Key Requirements:</h4>
                        <div className="flex flex-wrap gap-1">
                          {recommendation.jobs.requirements.slice(0, 5).map((req, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {req}
                            </Badge>
                          ))}
                          {recommendation.jobs.requirements.length > 5 && (
                            <Badge variant="outline" className="text-xs">
                              +{recommendation.jobs.requirements.length - 5} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}