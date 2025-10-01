import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MapPin, Calendar, Users, Zap, ChevronRight, Mic } from 'lucide-react';
import { useState } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import JobBookmarks from './JobBookmarks';
import { VoiceInterviewAgent } from '@/components/voice/VoiceInterviewAgent';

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

interface MobileJobCardProps {
  job: Job;
  onApply?: (jobId: string) => void;
  formatTimeAgo: (dateString: string) => string;
}

export const MobileJobCard = ({ job, onApply, formatTimeAgo }: MobileJobCardProps) => {
  const [isInterviewOpen, setIsInterviewOpen] = useState(false);
  const isMobile = useIsMobile();
  
  const handleStartInterview = () => {
    if (isMobile) {
      // For mobile, use direct dial number
      window.location.href = "tel:+14782427759";
    } else {
      setIsInterviewOpen(true);
    }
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
          <VoiceInterviewAgent
            jobId={job.id}
            jobTitle={job.title}
            companyName={job.company}
            onComplete={(result) => {
              setIsInterviewOpen(false);
              console.log('Interview completed:', result);
            }}
          />
        </DialogContent>
      </Dialog>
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

        {/* Location and Meta */}
        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
          <div className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            <span className="truncate">{job.location}</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span>{formatTimeAgo(job.created_at)}</span>
          </div>
          {job.application_count !== undefined && (
            <div className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              <span>{job.application_count}</span>
            </div>
          )}
        </div>

        {/* Salary */}
        {job.salary_range && (
          <div className="mb-3">
            <Badge variant="outline" className="text-xs font-medium">
              {job.salary_range}
            </Badge>
          </div>
        )}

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
            onClick={handleStartInterview} 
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
                Start AI Interview
              </>
            )}
          </Button>
          
          <div className="flex items-center justify-center text-xs text-muted-foreground bg-accent/30 rounded-md py-2 px-3">
            <span>Skip traditional applications • Get instant feedback</span>
          </div>
        </div>
      </CardContent>
    </Card>
    </>
  );
};