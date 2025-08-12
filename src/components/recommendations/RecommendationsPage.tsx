import { useState, useEffect } from 'react';
import { JobRecommendation } from '@/pages/Recommendations';
import { RecommendationsHeader } from './RecommendationsHeader';
import { RecommendationsStats } from './RecommendationsStats';
import { RecommendationsFilters } from './RecommendationsFilters';
import { RecommendationsContent } from './RecommendationsContent';

interface RecommendationsPageProps {
  recommendations: JobRecommendation[];
  generating: boolean;
  bookmarkedJobs: Set<string>;
  jobFeedback: Record<string, 'liked' | 'disliked'>;
  viewedJobs: Set<string>;
  onGenerateRecommendations: () => void;
  onBookmark: (jobId: string) => void;
  onFeedback: (jobId: string, feedback: 'liked' | 'disliked') => void;
  onViewJob: (jobId: string) => void;
  onApply: (jobId: string) => void;
  onShareJob: (job: any) => void;
}

export const RecommendationsPage = ({
  recommendations,
  generating,
  bookmarkedJobs,
  jobFeedback,
  viewedJobs,
  onGenerateRecommendations,
  onBookmark,
  onFeedback,
  onViewJob,
  onApply,
  onShareJob
}: RecommendationsPageProps) => {
  const [filteredRecommendations, setFilteredRecommendations] = useState<JobRecommendation[]>([]);
  const [sortBy, setSortBy] = useState<string>('match_score');
  const [filterBy, setFilterBy] = useState<string>('all');

  useEffect(() => {
    filterAndSortRecommendations();
  }, [recommendations, sortBy, filterBy, bookmarkedJobs, jobFeedback, viewedJobs]);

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

  const getRecommendationStats = () => {
    const total = recommendations.length;
    const highMatch = recommendations.filter(r => r.match_score >= 80).length;
    const bookmarked = recommendations.filter(r => bookmarkedJobs.has(r.job_id)).length;
    const viewed = recommendations.filter(r => viewedJobs.has(r.job_id)).length;
    
    return { total, highMatch, bookmarked, viewed };
  };

  const stats = getRecommendationStats();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <RecommendationsHeader
        generating={generating}
        onGenerateRecommendations={onGenerateRecommendations}
      />

      {recommendations.length > 0 && (
        <>
          <RecommendationsStats stats={stats} />
          <RecommendationsFilters
            sortBy={sortBy}
            filterBy={filterBy}
            onSortChange={setSortBy}
            onFilterChange={setFilterBy}
          />
        </>
      )}

      <RecommendationsContent
        recommendations={recommendations}
        filteredRecommendations={filteredRecommendations}
        generating={generating}
        bookmarkedJobs={bookmarkedJobs}
        jobFeedback={jobFeedback}
        viewedJobs={viewedJobs}
        onGenerateRecommendations={onGenerateRecommendations}
        onBookmark={onBookmark}
        onFeedback={onFeedback}
        onViewJob={onViewJob}
        onApply={onApply}
        onShareJob={onShareJob}
      />
    </div>
  );
};