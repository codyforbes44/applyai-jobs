import { supabase } from '@/integrations/supabase/client';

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

export class AIService {
  static async analyzeResume(applicationData: any, jobDetails: any): Promise<AIAnalysisResult> {
    try {
      const { data, error } = await supabase.functions.invoke('ai-screening', {
        body: { applicationData, jobDetails }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Resume analysis failed:', error);
      throw new Error('Failed to analyze resume');
    }
  }

  static async evaluateInterview(answers: any[], applicationId: string): Promise<AIAnalysisResult> {
    try {
      const { data, error } = await supabase.functions.invoke('ai-interview', {
        body: { answers, applicationId }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Interview evaluation failed:', error);
      throw new Error('Failed to evaluate interview');
    }
  }

  static async generateQuestions(jobId: string, difficulty?: string): Promise<any[]> {
    try {
      const { data, error } = await supabase.functions.invoke('get-interview-questions', {
        body: { jobId, difficulty }
      });

      if (error) throw error;
      return data.questions || [];
    } catch (error) {
      console.error('Question generation failed:', error);
      throw new Error('Failed to generate questions');
    }
  }

  static async performJobMatch(candidateProfile: any, jobRequirements: any): Promise<JobMatchAnalysis> {
    try {
      const { data, error } = await supabase.functions.invoke('ai-job-matching', {
        body: { candidateProfile, jobRequirements }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Job matching failed:', error);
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
      console.error('Job description optimization failed:', error);
      throw new Error('Failed to optimize job description');
    }
  }
}
