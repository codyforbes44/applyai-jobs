import { memo, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, ArrowRight, Mic } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import JobBookmarks from "@/components/jobs/JobBookmarks";
import { InterviewLauncher } from "@/components/interview/InterviewLauncher";
import { useInterviewLauncher } from "@/hooks/useInterviewLauncher";
import type { Job } from "@/types/job";

interface OptimizedJobCardProps {
  job: Job;
  onStartInterview?: (jobId: string) => void;
  formatTimeAgo: (dateString: string) => string;
}

// Memoized sub-components to prevent unnecessary re-renders
const JobMetadata = memo(({ 
  created_at, 
  formatTimeAgo 
}: {
  created_at: string;
  formatTimeAgo: (dateString: string) => string;
}) => (
  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-4">
    <div className="flex items-center gap-1">
      <Clock className="h-4 w-4" />
      Posted {formatTimeAgo(created_at)}
    </div>
  </div>
));

JobMetadata.displayName = 'JobMetadata';

const RequirementsList = memo(({ requirements }: { requirements: string[] }) => (
  <div>
    <h4 className="font-semibold mb-2">Requirements:</h4>
    <ul className="text-sm text-muted-foreground space-y-1">
      {requirements.map((req, idx) => (
        <li key={idx} className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-primary rounded-full" />
          {req}
        </li>
      ))}
    </ul>
  </div>
));

RequirementsList.displayName = 'RequirementsList';

const BenefitsList = memo(({ benefits }: { benefits: string[] }) => (
  <div>
    <h4 className="font-semibold mb-2">Benefits:</h4>
    <ul className="text-sm text-muted-foreground space-y-1">
      {benefits.map((benefit, idx) => (
        <li key={idx} className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-success rounded-full" />
          {benefit}
        </li>
      ))}
    </ul>
  </div>
));

BenefitsList.displayName = 'BenefitsList';

export const OptimizedJobCard = memo(({ job, onStartInterview, formatTimeAgo }: OptimizedJobCardProps) => {
  const isMobile = useIsMobile();
  const { isOpen, mode, selectedJob, openLauncher, closeLauncher } = useInterviewLauncher();
  
  const handleInstantInterview = useCallback(() => {
    if (isMobile) {
      // For mobile, use direct dial number for voice interview
      window.location.href = "tel:+14782427759";
    } else {
      // Open interview launcher in instant mode
      openLauncher(job.id, job.title, job.company, 'instant');
      onStartInterview?.(job.id);
    }
  }, [isMobile, job.id, job.title, job.company, openLauncher, onStartInterview]);

  const handleScheduledInterview = useCallback(() => {
    if (isMobile) {
      // For mobile, use direct dial number for voice interview
      window.location.href = "tel:+14782427759";
    } else {
      // Open interview launcher in scheduled mode
      openLauncher(job.id, job.title, job.company, 'scheduled');
      onStartInterview?.(job.id);
    }
  }, [isMobile, job.id, job.title, job.company, openLauncher, onStartInterview]);

  const formattedJobType = job.job_type.replace("_", " ");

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

      <Card className="group shadow-lg hover:shadow-2xl transition-all duration-300 border-border/50 hover:border-primary/30 bg-gradient-to-br from-background to-accent/5">
        <CardHeader>
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4">
            <div className="flex-1">
              <CardTitle className="text-xl sm:text-2xl mb-3 leading-tight group-hover:text-primary transition-colors">
                {job.title}
              </CardTitle>
              <CardDescription className="text-base sm:text-lg font-medium text-foreground">
                {job.company}
              </CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="flex items-center gap-2">
                <JobBookmarks jobId={job.id} />
                <Badge variant="secondary" className="w-fit px-3 py-1">
                  {formattedJobType}
                </Badge>
              </div>
              <Button onClick={handleInstantInterview} size="lg" className="w-full sm:w-auto bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90">
                {isMobile ? (
                  <>
                    <Mic className="h-4 w-4 mr-1" />
                    Call for Interview
                  </>
                ) : (
                  <>
                    Start Interview
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </>
                )}
              </Button>
            </div>
          </div>
          
          <JobMetadata
            created_at={job.created_at}
            formatTimeAgo={formatTimeAgo}
          />
        </CardHeader>
        
        <CardContent>
          <p className="text-muted-foreground mb-4">{job.description}</p>
          
          <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
            <RequirementsList requirements={job.requirements} />
            <BenefitsList benefits={job.benefits} />
          </div>
        </CardContent>
        
        <CardFooter className="bg-gradient-to-r from-primary/5 to-secondary/5 border-t border-border/30">
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center w-full gap-4">
            <div className="text-sm text-muted-foreground text-center lg:text-left">
              <span className="font-medium">Secure Interview Process:</span> MFA verification • Identity protection • Background checks • AI-powered interview
            </div>
            <Button onClick={handleScheduledInterview} size="lg" className="w-full lg:w-auto bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90">
              {isMobile ? 'Call for Interview' : 'Schedule Secure Interview'}
            </Button>
          </div>
        </CardFooter>
      </Card>
    </>
  );
});

OptimizedJobCard.displayName = 'OptimizedJobCard';