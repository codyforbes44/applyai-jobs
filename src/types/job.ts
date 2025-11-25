/**
 * Centralized Job type definitions
 * Used across all job-related components
 */

export interface Job {
  id: string;
  title: string;
  company: string;
  job_type: string;
  description: string; // Will become general_statement (1-2 sentences)
  requirements: string[]; // Legacy - not displayed on cards
  benefits: string[]; // Legacy - not displayed on cards
  status: string;
  created_at: string;
  // New fields for simplified job catalog
  general_statement?: string; // Short 1-2 sentence description
  external_job_url?: string; // Link to employer's full job posting
  employer_contact?: string; // Optional contact info
  market_insights?: any; // JSONB from database - typed as interface for display
  // Removed: location, application_count, salary range per admin requirements
  ai_match_score?: number;
  interview_count?: number;
  category?: string;
  salary_range?: string; // Internal only, not displayed
}

export interface MarketInsights {
  avg_salary_range?: string;
  demand_score: number; // 1-10
  growth_trend: 'rising' | 'stable' | 'declining';
  skill_requirements_trend?: string[];
  regional_availability?: { region: string; openings: number }[];
}

export interface JobFilters {
  search: string;
  jobType: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export type JobStatus = 'active' | 'closed' | 'draft' | 'filled';
export type JobType = 'full-time' | 'part-time' | 'contract' | 'internship';
