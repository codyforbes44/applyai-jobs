import { Button } from '@/components/ui/button';
import { Target, RefreshCw } from 'lucide-react';

interface RecommendationsHeaderProps {
  generating: boolean;
  onGenerateRecommendations: () => void;
}

export const RecommendationsHeader = ({
  generating,
  onGenerateRecommendations
}: RecommendationsHeaderProps) => {
  return (
    <div className="mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Target className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Job Recommendations</h1>
            <p className="text-muted-foreground">AI-powered job matches based on your profile</p>
          </div>
        </div>
        <Button onClick={onGenerateRecommendations} disabled={generating} size="lg" className="min-h-[44px]">
          <RefreshCw className={`h-4 w-4 mr-2 ${generating ? 'animate-spin' : ''}`} />
          {generating ? 'Generating...' : 'Generate New'}
        </Button>
      </div>
    </div>
  );
};