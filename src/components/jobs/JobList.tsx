import React from "react";
import { OptimizedJobCard as JobCard } from "@/components/common/OptimizedJobCard";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";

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

interface JobListProps {
  jobs: Job[];
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onApply: (jobId: string) => void;
  formatTimeAgo: (dateString: string) => string;
}

export const JobList = ({ jobs, currentPage, totalPages, onPageChange, onApply, formatTimeAgo }: JobListProps) => {
  // Compute unique pages to show
  const pages = new Set<number>();
  pages.add(1);
  pages.add(totalPages);
  for (let i = currentPage - 2; i <= currentPage + 2; i++) {
    if (i >= 1 && i <= totalPages) pages.add(i);
  }
  const pageList = Array.from(pages).sort((a, b) => a - b);

  return (
    <div className="space-y-6">
      {jobs.map(job => (
        <JobCard 
          key={job.id} 
          job={job} 
          onApply={onApply}
          formatTimeAgo={formatTimeAgo}
        />
      ))}
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-8">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                  onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
                  className={currentPage === 1 ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                />
              </PaginationItem>

              {pageList.map((num, idx) => {
                const prev = pageList[idx - 1];
                const needsEllipsis = idx > 0 && prev !== undefined && num - prev > 1;
                return (
                  <div key={`group-${num}`} className="contents">
                    {needsEllipsis && (
                      <PaginationItem key={`ellipsis-${prev}`}><PaginationEllipsis /></PaginationItem>
                    )}
                    <PaginationItem key={`page-${num}`}>
                      <PaginationLink 
                        onClick={() => onPageChange(num)}
                        isActive={currentPage === num}
                        className="cursor-pointer"
                      >
                        {num}
                      </PaginationLink>
                    </PaginationItem>
                  </div>
                );
              })}

              <PaginationItem>
                <PaginationNext 
                  onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
                  className={currentPage === totalPages ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
};

export const JobListSkeleton = () => {
  return (
    <div className="space-y-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-lg border border-border/50 bg-card p-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-20" />
          </div>
          <Skeleton className="h-6 w-2/3 mt-2" />
          <div className="mt-4 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
          <div className="mt-4 flex gap-2">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
};