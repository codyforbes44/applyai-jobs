import { JobRecommendation } from '@/pages/Recommendations';
import { OptimizedRecommendationCard as RecommendationCard } from '@/components/common/OptimizedRecommendationCard';

interface RecommendationListViewProps {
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

export const RecommendationListView = ({
  recommendations,
  bookmarkedJobs,
  jobFeedback,
  viewedJobs,
  onBookmark,
  onFeedback,
  onViewJob,
  onApply,
  onShareJob
}: RecommendationListViewProps) => {
  return (
    <div className="space-y-4">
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
          variant="list"
        />
      ))}
    </div>
  );
};