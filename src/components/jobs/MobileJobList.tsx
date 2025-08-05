import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MobileJobCard } from './MobileJobCard';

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

interface MobileJobListProps {
  jobs: Job[];
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onApply: (jobId: string) => void;
  formatTimeAgo: (dateString: string) => string;
}

export const MobileJobList = ({ 
  jobs, 
  currentPage, 
  totalPages, 
  onPageChange, 
  onApply, 
  formatTimeAgo 
}: MobileJobListProps) => {
  return (
    <div className="space-y-4">
      {/* Job Cards */}
      <div className="space-y-3">
        {jobs.map((job) => (
          <MobileJobCard
            key={job.id}
            job={job}
            onApply={onApply}
            formatTimeAgo={formatTimeAgo}
          />
        ))}
      </div>

      {/* Mobile Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 bg-background border rounded-lg">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex items-center gap-1"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>

          <div className="flex items-center gap-1">
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex items-center gap-1"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
};