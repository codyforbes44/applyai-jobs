import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Zap, Mic } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import JobBookmarks from './JobBookmarks';
import { InterviewLauncher } from '@/components/interview/InterviewLauncher';
import { useInterviewLauncher } from '@/hooks/useInterviewLauncher';
import { JobMarketInsights } from '@/components/jobs/JobMarketInsights';
import type { Job } from '@/types/job';

interface MobileJobCardProps {
  job: Job;
  onStartInterview?: (jobId: string) => void;
  formatTimeAgo: (dateString: string) => string;
}

export const MobileJobCard = ({ job, onStartInterview, formatTimeAgo }: MobileJobCardProps) => {
  const isMobile = useIsMobile();
  const { isOpen, mode, selectedJob, openLauncher, closeLauncher } = useInterviewLauncher();
  
  const handleInstantInterview = () => {
    openLauncher(
      job.id, 
      job.title, 
      job.company, 
      'instant',
      job.description,
      job.requirements,
      job.benefits
    );
    onStartInterview?.(job.id);
  };

  return (
    <>
      {selectedJob && (
        <InterviewLauncher
          isOpen={isOpen}
          onClose={closeLauncher}
          jobId={selectedJob.id}
          jobTitle={selectedJob.title}
          company={selectedJob.company}
          jobDescription={selectedJob.description}
          jobRequirements={selectedJob.requirements}
          jobBenefits={selectedJob.benefits}
          mode={mode}
        />
      )}
      
    <Card className="border border-border/50 hover:shadow-md transition-all duration-200 active:scale-[0.98]">
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-base leading-tight mb-1 truncate">
              {job.title}
            </h3>
            <p className="text-muted-foreground text-sm mb-2 truncate">
              {job.company}
            </p>
            <Badge variant="secondary" className="text-xs">
              {job.job_type}
            </Badge>
          </div>
          <JobBookmarks jobId={job.id} />
        </div>

        {/* Meta */}
        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span>Posted {formatTimeAgo(job.created_at)}</span>
          </div>
        </div>

        {/* Description (truncated) */}
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {job.general_statement || job.description}
        </p>

        {job.external_job_url && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.open(job.external_job_url, '_blank')}
            className="w-full mb-4 text-xs h-8"
          >
            View Full Job Details →
          </Button>
        )}

        {/* Action Buttons */}
        <div className="space-y-2">
          <div className="flex gap-2">
            <JobMarketInsights insights={job.market_insights} size="sm" />
            <Button 
              onClick={handleInstantInterview} 
              className="flex-1 h-10 text-sm font-medium"
              size="sm"
            >
              <Mic className="h-4 w-4 mr-2" />
              Start Interview
            </Button>
          </div>
          
          <div className="flex items-center justify-center text-xs text-muted-foreground bg-accent/30 rounded-md py-2 px-3">
            <span>Direct interview • Start immediately</span>
          </div>
        </div>
      </CardContent>
    </Card>
    </>
  );
};