import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { AIService } from '@/utils/aiService';
import Layout from '@/components/Layout';
import { SEO } from '@/components/SEO';
import { RecommendationsPage } from '@/components/recommendations/RecommendationsPage';
import { Skeleton } from '@/components/ui/skeleton';
import { ResponsiveContainer, ResponsiveGrid } from '@/components/ui/responsive';

export interface JobRecommendation {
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
    // navigate is stable from react-router-dom, doesn't need to be in deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading]);

  const loadUserPreferences = async () => {
    if (!user) return;

    try {
      // Load bookmarked jobs from database
      const { data: bookmarks } = await supabase
        .from('job_bookmarks')
        .select('job_id')
        .eq('user_id', user.id);
      
      const bookmarked = new Set(bookmarks?.map(b => b.job_id) || []);
      setBookmarkedJobs(bookmarked);

      // Initialize empty feedback and viewed sets (can be expanded with database tables later)
      setJobFeedback({});
      setViewedJobs(new Set());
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
          
          if (matchResult.overallMatch >= 30) {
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
  };

  const handleViewJob = (jobId: string) => {
    const newViewed = new Set(viewedJobs);
    newViewed.add(jobId);
    setViewedJobs(newViewed);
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
      await navigator.clipboard.writeText(`${job.title} at ${job.company} - ${window.location.href}`);
      toast({ title: "Link copied to clipboard" });
    }
  };

  if (authLoading || loading) {
    return (
      <Layout>
        <SEO 
          title="Job Recommendations - Apply AI"
          description="AI-powered job recommendations matched to your skills and preferences."
        />
        <ResponsiveContainer maxWidth="xl" padding="md" className="py-6 sm:py-8">
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <Skeleton className="h-8 w-48 mb-2" />
                <Skeleton className="h-4 w-72" />
              </div>
              <Skeleton className="h-10 w-40" />
            </div>
            <ResponsiveGrid cols={{ mobile: 1, tabletPortrait: 2, desktop: 3 }} gap="md">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-48 w-full rounded-lg" />
              ))}
            </ResponsiveGrid>
          </div>
        </ResponsiveContainer>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO 
        title="Job Recommendations - Apply AI"
        description="Discover AI-powered job recommendations perfectly matched to your skills, experience, and career preferences."
        structuredData={{
          '@type': 'WebPage',
          name: 'Job Recommendations',
          description: 'AI-powered job recommendations and matching'
        }}
      />
      <RecommendationsPage
        recommendations={recommendations}
        generating={generating}
        bookmarkedJobs={bookmarkedJobs}
        jobFeedback={jobFeedback}
        viewedJobs={viewedJobs}
        onGenerateRecommendations={generateRecommendations}
        onBookmark={handleBookmark}
        onFeedback={handleFeedback}
        onViewJob={handleViewJob}
        onApply={handleApply}
        onShareJob={handleShareJob}
      />
    </Layout>
  );
}