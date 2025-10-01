import { memo, useState, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Clock, MapPin, DollarSign, Users, ArrowRight, Mic } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import JobBookmarks from "@/components/jobs/JobBookmarks";
import { VoiceInterviewAgent } from "@/components/voice/VoiceInterviewAgent";

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary_range?: string;
  job_type: string;
  description: string;
  requirements: string[];
  benefits: string[];
  status: string;
  created_at: string;
  application_count?: number;
}

interface OptimizedJobCardProps {
  job: Job;
  onApply?: (jobId: string) => void;
  formatTimeAgo: (dateString: string) => string;
}

// Memoized sub-components to prevent unnecessary re-renders
const JobMetadata = memo(({ 
  location, 
  salary_range, 
  created_at, 
  application_count, 
  formatTimeAgo 
}: {
  location: string;
  salary_range?: string;
  created_at: string;
  application_count?: number;
  formatTimeAgo: (dateString: string) => string;
}) => (
  <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3 sm:gap-4 text-sm text-muted-foreground mt-4">
    <div className="flex items-center gap-1">
      <MapPin className="h-4 w-4" />
      {location}
    </div>
    {salary_range && (
      <div className="flex items-center gap-1">
        <DollarSign className="h-4 w-4" />
        {salary_range}
      </div>
    )}
    <div className="flex items-center gap-1">
      <Clock className="h-4 w-4" />
      {formatTimeAgo(created_at)}
    </div>
    <div className="flex items-center gap-1">
      <Users className="h-4 w-4" />
      {application_count || 0} applicants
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

export const OptimizedJobCard = memo(({ job, onApply, formatTimeAgo }: OptimizedJobCardProps) => {
  const [isInterviewOpen, setIsInterviewOpen] = useState(false);
  const isMobile = useIsMobile();
  
  const handleStartInterview = useCallback(() => {
    if (isMobile) {
      // For mobile, use direct dial number
      window.location.href = "tel:+14782427759";
    } else {
      setIsInterviewOpen(true);
    }
  }, [isMobile]);

  const handleInterviewClose = useCallback(() => {
    setIsInterviewOpen(false);
  }, []);

  const handleInterviewComplete = useCallback((result: any) => {
    console.log('Interview completed:', result);
    setIsInterviewOpen(false);
  }, []);

  const formattedJobType = job.job_type.replace("_", " ");

  return (
    <>
      <Dialog open={isInterviewOpen} onOpenChange={setIsInterviewOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>AI Voice Interview - {job.title}</DialogTitle>
          </DialogHeader>
          <VoiceInterviewAgent
            jobId={job.id}
            jobTitle={job.title}
            companyName={job.company}
            onComplete={handleInterviewComplete}
          />
        </DialogContent>
      </Dialog>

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
              <Button onClick={handleStartInterview} size="lg" className="w-full sm:w-auto bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90">
                {isMobile ? (
                  <>
                    <Mic className="h-4 w-4 mr-1" />
                    Call for Interview
                  </>
                ) : (
                  <>
                    Start AI Interview
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </>
                )}
              </Button>
            </div>
          </div>
          
          <JobMetadata
            location={job.location}
            salary_range={job.salary_range}
            created_at={job.created_at}
            application_count={job.application_count}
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
              <span className="font-medium">AI Interview Features:</span> Voice conversation • Real-time analysis • Bias-free evaluation • Available 24/7
            </div>
            <Button onClick={handleStartInterview} size="lg" className="w-full lg:w-auto bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90">
              {isMobile ? 'Call for Live Interview' : 'Start Live AI Interview'}
            </Button>
          </div>
        </CardFooter>
      </Card>
    </>
  );
});

OptimizedJobCard.displayName = 'OptimizedJobCard';