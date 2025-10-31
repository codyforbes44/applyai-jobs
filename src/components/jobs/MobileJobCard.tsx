import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Zap, Mic } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import JobBookmarks from './JobBookmarks';
import { InterviewLauncher } from '@/components/interview/InterviewLauncher';
import { useInterviewLauncher } from '@/hooks/useInterviewLauncher';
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
    if (isMobile) {
      // For mobile, use direct dial number for voice interview
      window.location.href = "tel:+14782427759";
    } else {
      // Open interview launcher in instant mode
      openLauncher(job.id, job.title, job.company, 'instant');
      onStartInterview?.(job.id);
    }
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
          {job.description}
        </p>

        {/* Requirements (first 2) */}
        {job.requirements.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-medium text-muted-foreground mb-1">Key Requirements:</p>
            <div className="space-y-1">
              {job.requirements.slice(0, 2).map((req, index) => (
                <p key={index} className="text-xs text-muted-foreground flex items-start gap-1">
                  <span className="text-primary mt-1">•</span>
                  <span className="line-clamp-1">{req}</span>
                </p>
              ))}
              {job.requirements.length > 2 && (
                <p className="text-xs text-muted-foreground">
                  +{job.requirements.length - 2} more requirements
                </p>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2">
          <Button 
            onClick={handleInstantInterview} 
            className="w-full h-10 text-sm font-medium"
            size="sm"
          >
            {isMobile ? (
              <>
                <Mic className="h-4 w-4 mr-2" />
                Call for Interview
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 mr-2" />
                Start Interview
              </>
            )}
          </Button>
          
          <div className="flex items-center justify-center text-xs text-muted-foreground bg-accent/30 rounded-md py-2 px-3">
            <span>Direct interview • Start immediately</span>
          </div>
        </div>
      </CardContent>
    </Card>
    </>
  );
};