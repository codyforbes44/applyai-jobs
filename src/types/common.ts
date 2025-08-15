// Common type definitions used across the application

export interface User {
  id: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
    [key: string]: any;
  };
}

export interface NavigationItem {
  name: string;
  href: string;
  icon: any;
  roles?: AppRole[];
  description?: string;
}

export type AppRole = 'admin' | 'hr' | 'employer' | 'candidate' | 'unauthorized';

export interface PageProps {
  title?: string;
  description?: string;
  requireAuth?: boolean;
  allowedRoles?: AppRole[];
}

export interface LoadingState {
  loading: boolean;
  error?: string | null;
}

export interface DashboardStats {
  totalApplications: number;
  interviewsScheduled: number;
  profileCompleteness: number;
  recentActivity: Array<{
    type: string;
    description: string;
    timestamp: string;
  }>;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary_range?: string;
  job_type: string;
  experience_level: string;
  status: string;
  description?: string;
  requirements?: string[];
  benefits?: string[];
  posted_date?: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
}

export interface JobFilters {
  search: string;
  location: string;
  jobType: string;
  experienceLevel: string;
  salaryRange: string;
}

export interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  bio: string | null;
  skills: string[] | null;
  experience_level: string;
  preferred_location: string | null;
  desired_salary_range: string | null;
  role_preferences: string[] | null;
  work_preference: string | null;
  willing_to_relocate: boolean | null;
  open_to_sponsorship: boolean | null;
  work_authorization: string | null;
  visa_status: string | null;
  years_experience: number | null;
  education_level: string | null;
  availability_date: string | null;
  salary_min: number | null;
  salary_max: number | null;
  travel_willingness_percent: number | null;
  preferred_company_size: string | null;
  timezone: string | null;
  preferred_locations: string[] | null;
  job_types: string[] | null;
  languages: string[] | null;
  industries: string[] | null;
  certifications: string[] | null;
  linkedin_url: string | null;
  github_url: string | null;
  portfolio_url: string | null;
}