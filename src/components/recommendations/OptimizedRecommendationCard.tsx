
import { memo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Building2, MapPin, ExternalLink } from 'lucide-react';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary_range?: string;
  job_type: string;
  description: string;
}

interface OptimizedRecommendationCardProps {
  job: Job;
  variant?: 'compact' | 'full';
}

export const OptimizedRecommendationCard = memo(({
  job,
  variant = 'full'
}: OptimizedRecommendationCardProps) => {
  const matchScore = Math.floor(Math.random() * 30) + 70; // Mock match score

  if (variant === 'compact') {
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-sm line-clamp-1">{job.title}</h4>
              <Badge variant="secondary" className="text-xs">
                {matchScore}%
              </Badge>
            </div>
            
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Building2 className="h-3 w-3" />
              <span className="line-clamp-1">{job.company}</span>
            </div>
            
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span className="line-clamp-1">{job.location}</span>
            </div>
            
            <Progress value={matchScore} className="h-1" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{job.title}</CardTitle>
            <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
              <div className="flex items-center gap-1">
                <Building2 className="h-4 w-4" />
                {job.company}
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {job.location}
              </div>
            </div>
          </div>
          <Badge variant="outline" className="text-green-600">
            {matchScore}% Match
          </Badge>
        </div>
        
        <Progress value={matchScore} className="h-2" />
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {job.description}
        </p>

        <div className="flex items-center gap-2">
          <Badge variant="secondary">{job.job_type}</Badge>
          {job.salary_range && (
            <Badge variant="outline">{job.salary_range}</Badge>
          )}
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <ExternalLink className="h-4 w-4 mr-2" />
            View Details
          </Button>
          <Button size="sm">
            Apply Now
          </Button>
        </div>
      </CardContent>
    </Card>
  );
});

OptimizedRecommendationCard.displayName = 'OptimizedRecommendationCard';
