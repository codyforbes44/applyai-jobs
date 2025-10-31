/**
 * Centralized Job type definitions
 * Used across all job-related components
 */

export interface Job {
  id: string;
  title: string;
  company: string;
  job_type: string;
  description: string;
  requirements: string[];
  benefits: string[];
  status: string;
  created_at: string;
  // Removed: location, application_count, salary range per admin requirements
  ai_match_score?: number;
  interview_count?: number;
  category?: string;
  salary_range?: string; // Internal only, not displayed
}

export interface JobFilters {
  search: string;
  jobType: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export type JobStatus = 'active' | 'closed' | 'draft' | 'filled';
export type JobType = 'full-time' | 'part-time' | 'contract' | 'internship';
