import { memo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Building2, 
  MapPin, 
  DollarSign, 
  Bookmark, 
  BookmarkCheck, 
  Share2, 
  ExternalLink, 
  CheckCircle, 
  Eye, 
  ThumbsUp, 
  ThumbsDown,
  Award,
  TrendingUp,
  Target
} from 'lucide-react';

interface JobRecommendation {
  id: string;
  match_score: number;
  reasons: string[];
  jobs: {
    id: string;
    title: string;
    company: string;
    location: string;
    salary_range?: string;
    job_type: string;
    description: string;
  };
}

interface OptimizedRecommendationCardProps {
  recommendation: JobRecommendation;
  isBookmarked: boolean;
  feedback?: 'liked' | 'disliked' | null;
  isViewed: boolean;
  onBookmark: () => void;
  onFeedback: (feedback: 'liked' | 'disliked') => void;
  onViewJob: () => void;
  onApply: () => void;
  onShare: () => void;
  variant: 'grid' | 'list';
}

// Memoized utility functions to prevent recreation on every render
const getMatchScoreColor = (score: number): string => {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-blue-600';
  if (score >= 40) return 'text-yellow-600';
  return 'text-orange-600';
};

const getMatchScoreBadge = (score: number): string => {
  if (score >= 80) return 'Excellent Match';
  if (score >= 60) return 'Good Match';
  if (score >= 40) return 'Fair Match';
  return 'Potential Match';
};

const getMatchScoreIcon = (score: number) => {
  if (score >= 80) return <Award className="h-4 w-4" />;
  if (score >= 60) return <CheckCircle className="h-4 w-4" />;
  if (score >= 40) return <TrendingUp className="h-4 w-4" />;
  return <Target className="h-4 w-4" />;
};

// Memoized sub-components
const CompanyInfo = memo(({ company, location }: { company: string; location: string }) => (
  <div className="flex items-center gap-6 text-sm text-muted-foreground mb-3">
    <div className="flex items-center gap-1">
      <Building2 className="h-4 w-4" />
      {company}
    </div>
    <div className="flex items-center gap-1">
      <MapPin className="h-4 w-4" />
      {location}
    </div>
  </div>
));

CompanyInfo.displayName = 'CompanyInfo';

const JobDetails = memo(({ 
  jobType, 
  salaryRange 
}: { 
  jobType: string; 
  salaryRange?: string; 
}) => (
  <div className="flex items-center gap-4 text-sm">
    <Badge variant="secondary">{jobType}</Badge>
    {salaryRange && (
      <div className="flex items-center gap-1 text-muted-foreground">
        <DollarSign className="h-4 w-4" />
        {salaryRange}
      </div>
    )}
  </div>
));

JobDetails.displayName = 'JobDetails';

const MatchReasons = memo(({ reasons }: { reasons: string[] }) => (
  <div>
    <h4 className="font-medium text-sm mb-2">Why this matches you:</h4>
    <ul className="space-y-1 text-sm text-muted-foreground">
      {reasons.slice(0, 2).map((reason, index) => (
        <li key={index} className="flex items-start gap-2">
          <CheckCircle className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
          {reason}
        </li>
      ))}
    </ul>
  </div>
));

MatchReasons.displayName = 'MatchReasons';

const ActionButtons = memo(({ 
  onBookmark, 
  onShare, 
  isBookmarked 
}: { 
  onBookmark: () => void; 
  onShare: () => void; 
  isBookmarked: boolean; 
}) => (
  <div className="flex items-center gap-2">
    <Button variant="ghost" size="sm" onClick={onBookmark} className="p-2">
      {isBookmarked ? (
        <BookmarkCheck className="h-4 w-4 text-blue-600" />
      ) : (
        <Bookmark className="h-4 w-4" />
      )}
    </Button>
    <Button variant="ghost" size="sm" onClick={onShare} className="p-2">
      <Share2 className="h-4 w-4" />
    </Button>
  </div>
));

ActionButtons.displayName = 'ActionButtons';

export const OptimizedRecommendationCard = memo(({
  recommendation,
  isBookmarked,
  feedback,
  isViewed,
  onBookmark,
  onFeedback,
  onViewJob,
  onApply,
  onShare,
  variant
}: OptimizedRecommendationCardProps) => {
  const handleLike = useCallback(() => onFeedback('liked'), [onFeedback]);
  const handleDislike = useCallback(() => onFeedback('disliked'), [onFeedback]);

  const matchColorClass = getMatchScoreColor(recommendation.match_score);
  const matchBadgeText = getMatchScoreBadge(recommendation.match_score);
  const matchIcon = getMatchScoreIcon(recommendation.match_score);

  if (variant === 'list') {
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-xl font-semibold">{recommendation.jobs.title}</h3>
                <div className="flex items-center gap-2">
                  {matchIcon}
                  <span className={`font-bold ${matchColorClass}`}>
                    {recommendation.match_score}%
                  </span>
                </div>
                <Badge variant="outline" className={matchColorClass}>
                  {matchBadgeText}
                </Badge>
                {!isViewed && <Badge variant="secondary">New</Badge>}
              </div>
              
              <CompanyInfo 
                company={recommendation.jobs.company} 
                location={recommendation.jobs.location} 
              />

              <JobDetails 
                jobType={recommendation.jobs.job_type} 
                salaryRange={recommendation.jobs.salary_range} 
              />

              <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                {recommendation.jobs.description}
              </p>

              {recommendation.reasons.length > 0 && (
                <div className="mb-4">
                  <span className="text-sm font-medium">Key matches: </span>
                  <span className="text-sm text-muted-foreground">
                    {recommendation.reasons.slice(0, 3).join(' • ')}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 ml-6">
              <Button variant="ghost" size="sm" onClick={onBookmark}>
                {isBookmarked ? (
                  <BookmarkCheck className="h-4 w-4 text-blue-600" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
              </Button>
              <Button variant="outline" size="sm" onClick={onViewJob}>
                View Details
              </Button>
              <Button size="sm" onClick={onApply}>
                Apply Now
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-lg transition-all duration-200 border-l-4 border-l-primary/20">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <CardTitle className="text-lg">{recommendation.jobs.title}</CardTitle>
              {!isViewed && <Badge variant="secondary" className="text-xs">New</Badge>}
            </div>
            <CompanyInfo 
              company={recommendation.jobs.company} 
              location={recommendation.jobs.location} 
            />
          </div>
          <ActionButtons 
            onBookmark={onBookmark} 
            onShare={onShare} 
            isBookmarked={isBookmarked} 
          />
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            {matchIcon}
            <span className={`font-bold text-lg ${matchColorClass}`}>
              {recommendation.match_score}%
            </span>
          </div>
          <Badge variant="outline" className={matchColorClass}>
            {matchBadgeText}
          </Badge>
          <Progress value={recommendation.match_score} className="flex-1 h-2" />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {recommendation.jobs.description}
        </p>

        <JobDetails 
          jobType={recommendation.jobs.job_type} 
          salaryRange={recommendation.jobs.salary_range} 
        />

        {recommendation.reasons.length > 0 && (
          <MatchReasons reasons={recommendation.reasons} />
        )}

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              className={`p-2 ${feedback === 'liked' ? 'text-green-600' : ''}`}
            >
              <ThumbsUp className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDislike}
              className={`p-2 ${feedback === 'disliked' ? 'text-red-600' : ''}`}
            >
              <ThumbsDown className="h-4 w-4" />
            </Button>
            {isViewed && (
              <Badge variant="outline" className="text-xs">
                <Eye className="h-3 w-3 mr-1" />
                Viewed
              </Badge>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onViewJob}>
              <ExternalLink className="h-4 w-4 mr-2" />
              View Details
            </Button>
            <Button size="sm" onClick={onApply}>
              Apply Now
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

OptimizedRecommendationCard.displayName = 'OptimizedRecommendationCard';