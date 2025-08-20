import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Clock, MapPin, DollarSign, Users, ArrowRight } from "lucide-react";
import { useState } from "react";
import JobBookmarks from "@/components/jobs/JobBookmarks";
import { ElevenLabsVoiceInterview } from "@/components/interview/ElevenLabsVoiceInterview";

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

interface JobCardProps {
  job: Job;
  onApply?: (jobId: string) => void;
  formatTimeAgo: (dateString: string) => string;
}

export const JobCard = ({ job, onApply, formatTimeAgo }: JobCardProps) => {
  const [isInterviewOpen, setIsInterviewOpen] = useState(false);
  
  const handleStartInterview = () => {
    setIsInterviewOpen(true);
  };

  const handleInterviewComplete = (result: any) => {
    // Don't close modal immediately - let completion screen handle it
    console.log('Interview completed:', result);
  };

  return (
    <>
      <Dialog open={isInterviewOpen} onOpenChange={setIsInterviewOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>AI Voice Interview - {job.title}</DialogTitle>
          </DialogHeader>
          <ElevenLabsVoiceInterview
            jobId={job.id}
            onComplete={(result) => {
              setIsInterviewOpen(false);
              console.log('Interview completed:', result);
            }}
            questions={[]}
          />
        </DialogContent>
      </Dialog>
    <Card className="group shadow-lg hover:shadow-2xl transition-all duration-300 border-border/50 hover:border-primary/30 bg-gradient-to-br from-background to-accent/5">
      <CardHeader>
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4">
          <div className="flex-1">
            <CardTitle className="text-xl sm:text-2xl mb-3 leading-tight group-hover:text-primary transition-colors">{job.title}</CardTitle>
            <CardDescription className="text-base sm:text-lg font-medium text-foreground">{job.company}</CardDescription>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex items-center gap-2">
              <JobBookmarks jobId={job.id} />
              <Badge variant="secondary" className="w-fit px-3 py-1">
                {job.job_type.replace("_", " ")}
              </Badge>
            </div>
            <Button onClick={handleStartInterview} size="lg" className="w-full sm:w-auto bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90">
              Start AI Interview
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
        
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3 sm:gap-4 text-sm text-muted-foreground mt-4">
          <div className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {job.location}
          </div>
          {job.salary_range && (
            <div className="flex items-center gap-1">
              <DollarSign className="h-4 w-4" />
              {job.salary_range}
            </div>
          )}
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {formatTimeAgo(job.created_at)}
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            {job.application_count || 0} applicants
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <p className="text-muted-foreground mb-4">{job.description}</p>
        
        <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <h4 className="font-semibold mb-2">Requirements:</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              {job.requirements.map((req, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                  {req}
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-2">Benefits:</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              {job.benefits.map((benefit, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-success rounded-full" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="bg-gradient-to-r from-primary/5 to-secondary/5 border-t border-border/30">
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center w-full gap-4">
          <div className="text-sm text-muted-foreground text-center lg:text-left">
            <span className="font-medium">AI Interview Features:</span> Voice conversation • Real-time analysis • Bias-free evaluation • Available 24/7
          </div>
          <Button onClick={handleStartInterview} size="lg" className="w-full lg:w-auto bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90">
            Start Live AI Interview
          </Button>
        </div>
      </CardFooter>
    </Card>
    </>
  );
};