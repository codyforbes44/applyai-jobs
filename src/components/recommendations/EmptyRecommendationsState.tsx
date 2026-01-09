import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Target, RefreshCw } from 'lucide-react';

interface EmptyRecommendationsStateProps {
  generating: boolean;
  onGenerateRecommendations: () => void;
}

export const EmptyRecommendationsState = ({
  generating,
  onGenerateRecommendations
}: EmptyRecommendationsStateProps) => {
  return (
    <Card className="text-center py-16">
      <CardContent>
        <Target className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-xl font-semibold mb-2">No Recommendations Yet</h3>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
          Click "Generate New" to get AI-powered job recommendations based on your profile and preferences.
        </p>
        <Button onClick={onGenerateRecommendations} disabled={generating} className="min-h-[44px]">
          <RefreshCw className={`h-4 w-4 mr-2 ${generating ? 'animate-spin' : ''}`} />
          {generating ? 'Generating...' : 'Generate Recommendations'}
        </Button>
      </CardContent>
    </Card>
  );
};