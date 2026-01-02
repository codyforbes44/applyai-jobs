import { memo, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, ArrowRight, Mic } from "lucide-react";
import JobBookmarks from "@/components/jobs/JobBookmarks";
import { InterviewLauncher } from "@/components/interview/InterviewLauncher";
import { useInterviewLauncher } from "@/hooks/useInterviewLauncher";
import { JobMarketInsights } from "@/components/jobs/JobMarketInsights";
import { ResponsiveStack, ResponsiveButton } from "@/components/ui/responsive-components";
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
  const { isOpen, mode, selectedJob, openLauncher, closeLauncher } = useInterviewLauncher();
  
  const handleInstantInterview = useCallback(() => {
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
  }, [job.id, job.title, job.company, job.description, job.requirements, job.benefits, openLauncher, onStartInterview]);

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
          jobDescription={selectedJob.description}
          jobRequirements={selectedJob.requirements}
          jobBenefits={selectedJob.benefits}
          mode={mode}
        />
      )}

      <Card className="group shadow-lg hover:shadow-2xl transition-all duration-300 border-border/50 hover:border-primary/30 bg-gradient-to-br from-background to-accent/5">
        <CardHeader className="p-4 sm:p-6">
          <ResponsiveStack direction={{ mobile: 'col', desktop: 'row' }} justify="between" align="start" gap="md">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg sm:text-xl lg:text-2xl mb-2 sm:mb-3 leading-tight group-hover:text-primary transition-colors">
                {job.title}
              </CardTitle>
              <CardDescription className="text-sm sm:text-base lg:text-lg font-medium text-foreground">
                {job.company}
              </CardDescription>
            </div>
            <ResponsiveStack direction={{ mobile: 'col', desktop: 'row' }} align="center" gap="sm" className="w-full lg:w-auto">
              <div className="flex items-center gap-2 justify-between sm:justify-start">
                <JobBookmarks jobId={job.id} />
                <Badge variant="secondary" className="w-fit px-2.5 sm:px-3 py-1 text-xs sm:text-sm">
                  {formattedJobType}
                </Badge>
              </div>
              <ResponsiveButton 
                onClick={handleInstantInterview} 
                size="lg" 
                fullWidth 
                className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
              >
                <Mic className="h-4 w-4 mr-1" />
                Start Interview
                <ArrowRight className="h-4 w-4 ml-1" />
              </ResponsiveButton>
            </ResponsiveStack>
          </ResponsiveStack>
          
          <JobMetadata
            created_at={job.created_at}
            formatTimeAgo={formatTimeAgo}
          />
        </CardHeader>
        
        <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-3 sm:mb-4">
            {job.general_statement || job.description}
          </p>

          <div className="flex flex-wrap gap-2">
            <JobMarketInsights insights={job.market_insights} size="sm" />
            
            {job.external_job_url && (
              <Button
                variant="outline"
                size="sm"
                className="min-h-[44px] sm:min-h-0"
                onClick={() => window.open(job.external_job_url, '_blank')}
              >
                View Full Job Details
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );
});

OptimizedJobCard.displayName = 'OptimizedJobCard';