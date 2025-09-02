import { JobRecommendation } from '@/pages/Recommendations';
import { OptimizedRecommendationCard as RecommendationCard } from '@/components/common/OptimizedRecommendationCard';

interface RecommendationGridViewProps {
  recommendations: JobRecommendation[];
  bookmarkedJobs: Set<string>;
  jobFeedback: Record<string, 'liked' | 'disliked'>;
  viewedJobs: Set<string>;
  onBookmark: (jobId: string) => void;
  onFeedback: (jobId: string, feedback: 'liked' | 'disliked') => void;
  onViewJob: (jobId: string) => void;
  onApply: (jobId: string) => void;
  onShareJob: (job: any) => void;
}

export const RecommendationGridView = ({
  recommendations,
  bookmarkedJobs,
  jobFeedback,
  viewedJobs,
  onBookmark,
  onFeedback,
  onViewJob,
  onApply,
  onShareJob
}: RecommendationGridViewProps) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {recommendations.map((recommendation) => (
        <RecommendationCard
          key={recommendation.id}
          recommendation={recommendation}
          isBookmarked={bookmarkedJobs.has(recommendation.job_id)}
          feedback={jobFeedback[recommendation.job_id]}
          isViewed={viewedJobs.has(recommendation.job_id)}
          onBookmark={() => onBookmark(recommendation.job_id)}
          onFeedback={(feedback) => onFeedback(recommendation.job_id, feedback)}
          onViewJob={() => onViewJob(recommendation.job_id)}
          onApply={() => onApply(recommendation.jobs.id)}
          onShare={() => onShareJob(recommendation.jobs)}
          variant="grid"
        />
      ))}
    </div>
  );
};