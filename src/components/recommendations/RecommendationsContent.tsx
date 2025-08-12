import { JobRecommendation } from '@/pages/Recommendations';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { EmptyRecommendationsState } from './EmptyRecommendationsState';
import { RecommendationGridView } from './RecommendationGridView';
import { RecommendationListView } from './RecommendationListView';

interface RecommendationsContentProps {
  recommendations: JobRecommendation[];
  filteredRecommendations: JobRecommendation[];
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

export const RecommendationsContent = ({
  recommendations,
  filteredRecommendations,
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
}: RecommendationsContentProps) => {
  if (recommendations.length === 0) {
    return (
      <EmptyRecommendationsState
        generating={generating}
        onGenerateRecommendations={onGenerateRecommendations}
      />
    );
  }

  const commonProps = {
    recommendations: filteredRecommendations,
    bookmarkedJobs,
    jobFeedback,
    viewedJobs,
    onBookmark,
    onFeedback,
    onViewJob,
    onApply,
    onShareJob
  };

  return (
    <Tabs defaultValue="grid" className="w-full">
      <TabsList className="mb-6">
        <TabsTrigger value="grid">Grid View</TabsTrigger>
        <TabsTrigger value="list">List View</TabsTrigger>
      </TabsList>

      <TabsContent value="grid">
        <RecommendationGridView {...commonProps} />
      </TabsContent>

      <TabsContent value="list">
        <RecommendationListView {...commonProps} />
      </TabsContent>
    </Tabs>
  );
};