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
  location: string;
  application_count?: number;
  ai_match_score?: number;
  interview_count?: number;
}

export interface JobFilters {
  search: string;
  jobType: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export type JobStatus = 'active' | 'closed' | 'draft' | 'filled';
export type JobType = 'full-time' | 'part-time' | 'contract' | 'internship';
