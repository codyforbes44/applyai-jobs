import { useNavigate } from 'react-router-dom';
import { ResponsiveText } from "@/components/ui/responsive";
import { ResponsiveCard, ResponsiveButton } from "@/components/ui/responsive-components";
import { OptimizedRecommendationCard } from '@/components/recommendations/OptimizedRecommendationCard';

interface JobRecommendation {
  id: string;
  title: string;
  company: string;
  job_type?: string;
  description?: string;
  salary_range?: string;
  score?: number;
}

interface DashboardRecommendationsProps {
  recommendations: JobRecommendation[];
}

export function DashboardRecommendations({ recommendations }: DashboardRecommendationsProps) {
  const navigate = useNavigate();

  return (
    <ResponsiveCard className="p-6">
      <ResponsiveText
        as="h3"
        size={{ mobile: 'lg', tabletLandscape: 'xl' }}
        weight="semibold"
        className="text-foreground mb-4"
      >
        AI Recommendations
      </ResponsiveText>
      
      <div className="space-y-4">
        {recommendations.map((job) => (
          <OptimizedRecommendationCard
            key={job.id}
            job={{
              ...job,
              job_type: job.job_type || 'Full-time',
              description: job.description || ''
            }}
            variant="compact"
          />
        ))}
      </div>

      <ResponsiveButton
        size={{ mobile: "sm" }}
        variant="outline"
        fullWidth={{ mobile: true }}
        className="mt-4"
        onClick={() => navigate('/recommendations')}
      >
        View All Recommendations
      </ResponsiveButton>
    </ResponsiveCard>
  );
}
