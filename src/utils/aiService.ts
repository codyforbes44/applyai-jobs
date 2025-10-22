import { supabase } from '@/integrations/supabase/client';
import { createComponentLogger } from '@/utils/logger';

const logger = createComponentLogger('AIService');

export interface AIAnalysisResult {
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  recommendation: string;
  confidence: number;
}

export interface JobMatchAnalysis {
  overallMatch: number;
  skillsMatch: number;
  experienceMatch: number;
  culturalFit: number;
  keyInsights: string[];
  recommendations: string[];
  confidence: number;
}

interface ApplicationData {
  [key: string]: unknown;
}

interface JobDetails {
  [key: string]: unknown;
}

interface InterviewAnswer {
  question: string;
  answer: string;
  [key: string]: unknown;
}

interface CandidateProfile {
  skills?: string[];
  experience_years?: number;
  [key: string]: unknown;
}

interface JobRequirements {
  title?: string;
  requirements?: string[];
  company?: string;
  [key: string]: unknown;
}

interface NormalizedData {
  normalizedContent: string;
  detectedFields: string[];
  [key: string]: unknown;
}

interface StatisticalMatchResult {
  logisticScore: number;
  randomForestScore: number;
  gradientBoostScore: number;
  ensembleScore: number;
  [key: string]: unknown;
}

export class AIService {
  static async analyzeResume(applicationData: ApplicationData, jobDetails: JobDetails): Promise<AIAnalysisResult> {
    try {
      const { data, error } = await supabase.functions.invoke('ai-screening', {
        body: { applicationData, jobDetails }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      logger.error('Resume analysis failed', { error });
      throw new Error('Failed to analyze resume');
    }
  }

  static async evaluateInterview(answers: InterviewAnswer[], applicationId: string): Promise<AIAnalysisResult> {
    try {
      const { data, error } = await supabase.functions.invoke('ai-interview', {
        body: { answers, applicationId }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      logger.error('Interview evaluation failed', { error, applicationId });
      throw new Error('Failed to evaluate interview');
    }
  }

  static async generateQuestions(jobId: string, difficulty?: string): Promise<InterviewAnswer[]> {
    try {
      const { data, error } = await supabase.functions.invoke('get-interview-questions', {
        body: { jobId, difficulty }
      });

      if (error) throw error;
      return data.questions || [];
    } catch (error) {
      logger.error('Question generation failed', { error, jobId, difficulty });
      throw new Error('Failed to generate questions');
    }
  }

  static async performJobMatch(candidateProfile: CandidateProfile, jobRequirements: JobRequirements): Promise<JobMatchAnalysis> {
    try {
      const { data, error } = await supabase.functions.invoke('ai-job-matching', {
        body: { candidateProfile, jobRequirements }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      logger.error('Job matching failed', { error });
      throw new Error('Failed to perform job matching');
    }
  }

  static async optimizeJobDescription(jobDescription: string, industry: string): Promise<string> {
    try {
      const { data, error } = await supabase.functions.invoke('optimize-job-description', {
        body: { jobDescription, industry }
      });

      if (error) throw error;
      return data.optimizedDescription;
    } catch (error) {
      logger.error('Job description optimization failed', { error, industry });
      throw new Error('Failed to optimize job description');
    }
  }

  static async normalizeApplicationData(applicationContent: string, applicationId: string): Promise<NormalizedData> {
    try {
      const { data, error } = await supabase.functions.invoke('data-normalization', {
        body: { applicationContent, applicationId }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      logger.error('Data normalization failed', { error, applicationId });
      throw new Error('Failed to normalize application data');
    }
  }

  static async runStatisticalMatching(
    applicationId: string, 
    jobId: string, 
    candidateProfile: CandidateProfile, 
    jobRequirements: JobRequirements
  ): Promise<StatisticalMatchResult> {
    try {
      const { data, error } = await supabase.functions.invoke('statistical-matching', {
        body: { applicationId, jobId, candidateProfile, jobRequirements }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      logger.error('Statistical matching failed', { error, applicationId, jobId });
      throw new Error('Failed to run statistical matching');
    }
  }
}
