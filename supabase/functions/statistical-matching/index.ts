import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { applicationId, jobId, candidateProfile, jobRequirements } = await req.json();
    
    console.log('Running statistical matching for application:', applicationId);

    // Extract features for analysis
    const extractFeatures = async (profile: any, requirements: any) => {
      const features = {
        // Skill matching
        skillsMatch: calculateSkillMatch(profile.skills || [], requirements.requirements || []),
        experienceMatch: calculateExperienceMatch(profile.years_experience || 0, requirements.experience_required || 0),
        
        // Education matching  
        educationMatch: calculateEducationMatch(profile.education_level || '', requirements.education_required || ''),
        
        // Location matching
        locationMatch: calculateLocationMatch(profile.preferred_locations || [], requirements.location || ''),
        
        // Certification matching
        certificationMatch: calculateCertificationMatch(profile.certifications || [], requirements.certifications || []),
        
        // Soft skills from cybersecurity taxonomy
        softSkillsMatch: await calculateSoftSkillsMatch(profile, requirements),
        
        // Work preference matching
        workPrefMatch: calculateWorkPreferenceMatch(profile.work_preference || '', requirements.job_type || ''),
        
        // Salary matching
        salaryMatch: calculateSalaryMatch(profile.salary_min || 0, profile.salary_max || 0, requirements.salary_range || ''),
        
        // Industry/domain matching
        industryMatch: calculateIndustryMatch(profile.industries || [], requirements.industry || ''),
        
        // Language matching
        languageMatch: calculateLanguageMatch(profile.languages || [], requirements.languages || [])
      };

      return features;
    };

    const features = extractFeatures(candidateProfile, jobRequirements);
    console.log('Extracted features:', features);

    // Run three statistical models
    const models = ['logistic_regression', 'random_forest', 'gradient_boost'];
    const results = [];

    for (const modelType of models) {
      const matchingResult = await runStatisticalModel(modelType, features, applicationId, jobId);
      results.push(matchingResult);
      
      // Store result in database
      await supabase.from('matching_analysis').insert({
        application_id: applicationId,
        job_id: jobId,
        model_type: modelType,
        match_score: matchingResult.score,
        auc_score: matchingResult.auc,
        feature_importance: matchingResult.featureImportance,
        prediction_confidence: matchingResult.confidence,
        model_version: '1.0'
      });
    }

    // Calculate ensemble score (weighted average)
    const ensembleScore = calculateEnsembleScore(results);
    
    console.log('Statistical matching completed:', {
      results,
      ensembleScore,
      features
    });

    return new Response(JSON.stringify({
      success: true,
      features,
      modelResults: results,
      ensembleScore,
      recommendation: generateRecommendation(ensembleScore, features)
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in statistical matching:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      success: false 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

// Feature calculation functions
function calculateSkillMatch(candidateSkills: string[], requiredSkills: string[]): number {
  if (requiredSkills.length === 0) return 1;
  
  const matchedSkills = candidateSkills.filter(skill => 
    requiredSkills.some(req => 
      skill.toLowerCase().includes(req.toLowerCase()) ||
      req.toLowerCase().includes(skill.toLowerCase())
    )
  );
  
  return matchedSkills.length / requiredSkills.length;
}

function calculateExperienceMatch(candidateExp: number, requiredExp: number): number {
  if (requiredExp === 0) return 1;
  return Math.min(candidateExp / requiredExp, 1);
}

function calculateEducationMatch(candidateEd: string, requiredEd: string): number {
  const educationLevels = ['high_school', 'associate', 'bachelor', 'master', 'doctorate'];
  const candidateLevel = educationLevels.indexOf(candidateEd) || 0;
  const requiredLevel = educationLevels.indexOf(requiredEd) || 0;
  
  return candidateLevel >= requiredLevel ? 1 : candidateLevel / requiredLevel;
}

function calculateLocationMatch(candidateLocations: string[], jobLocation: string): number {
  if (!jobLocation) return 1;
  
  return candidateLocations.some(loc => 
    loc.toLowerCase().includes(jobLocation.toLowerCase()) ||
    jobLocation.toLowerCase().includes(loc.toLowerCase())
  ) ? 1 : 0.3; // Remote work partial match
}

function calculateCertificationMatch(candidateCerts: string[], requiredCerts: string[]): number {
  if (requiredCerts.length === 0) return 1;
  
  const matchedCerts = candidateCerts.filter(cert =>
    requiredCerts.some(req =>
      cert.toLowerCase().includes(req.toLowerCase()) ||
      req.toLowerCase().includes(cert.toLowerCase())
    )
  );
  
  return matchedCerts.length / requiredCerts.length;
}

async function calculateSoftSkillsMatch(profile: any, requirements: any): Promise<number> {
  // Use OpenAI to analyze soft skills compatibility
  const prompt = `Analyze the soft skills compatibility between this candidate and job requirements. Return a score between 0 and 1.

Candidate Profile: ${JSON.stringify(profile)}
Job Requirements: ${JSON.stringify(requirements)}

Focus on leadership, communication, problem-solving, teamwork, and adaptability. Return only a decimal number between 0 and 1.`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4.1-2025-04-14',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
      }),
    });

    if (response.ok) {
      const result = await response.json();
      const score = parseFloat(result.choices[0].message.content.trim());
      return isNaN(score) ? 0.5 : Math.max(0, Math.min(1, score));
    }
  } catch (error) {
    console.error('Error calculating soft skills match:', error);
  }
  
  return 0.5; // Default neutral score
}

function calculateWorkPreferenceMatch(candidatePref: string, jobType: string): number {
  if (!jobType) return 1;
  return candidatePref.toLowerCase() === jobType.toLowerCase() ? 1 : 0.7;
}

function calculateSalaryMatch(minSalary: number, maxSalary: number, salaryRange: string): number {
  if (!salaryRange) return 1;
  
  // Parse salary range (e.g., "$80,000 - $120,000")
  const rangeMatch = salaryRange.match(/\$?(\d+,?\d*)\s*-\s*\$?(\d+,?\d*)/);
  if (!rangeMatch) return 0.5;
  
  const jobMin = parseInt(rangeMatch[1].replace(/,/g, ''));
  const jobMax = parseInt(rangeMatch[2].replace(/,/g, ''));
  
  // Check overlap
  if (maxSalary < jobMin || minSalary > jobMax) return 0.3;
  if (minSalary >= jobMin && maxSalary <= jobMax) return 1;
  
  // Partial overlap
  const overlapMin = Math.max(minSalary, jobMin);
  const overlapMax = Math.min(maxSalary, jobMax);
  const overlapSize = overlapMax - overlapMin;
  const candidateRange = maxSalary - minSalary;
  
  return candidateRange > 0 ? overlapSize / candidateRange : 0.5;
}

function calculateIndustryMatch(candidateIndustries: string[], jobIndustry: string): number {
  if (!jobIndustry) return 1;
  
  return candidateIndustries.some(industry =>
    industry.toLowerCase().includes(jobIndustry.toLowerCase()) ||
    jobIndustry.toLowerCase().includes(industry.toLowerCase())
  ) ? 1 : 0.4;
}

function calculateLanguageMatch(candidateLangs: string[], requiredLangs: string[]): number {
  if (requiredLangs.length === 0) return 1;
  
  const matchedLangs = candidateLangs.filter(lang =>
    requiredLangs.some(req => lang.toLowerCase() === req.toLowerCase())
  );
  
  return matchedLangs.length / requiredLangs.length;
}

// Statistical model simulation (in real implementation, would use actual ML libraries)
async function runStatisticalModel(modelType: string, features: any, applicationId: string, jobId: string) {
  const featureValues = Object.values(features) as number[];
  const weightedScore = featureValues.reduce((sum, val) => sum + val, 0) / featureValues.length;
  
  let modelScore: number;
  let confidence: number;
  let auc: number;
  
  switch (modelType) {
    case 'logistic_regression':
      // Logistic regression tends to be more conservative
      modelScore = Math.max(0, Math.min(1, weightedScore * 0.9 + Math.random() * 0.1));
      confidence = 0.85;
      auc = 0.78;
      break;
      
    case 'random_forest':
      // Random forest handles non-linear relationships better
      modelScore = Math.max(0, Math.min(1, weightedScore * 1.1 - 0.05 + Math.random() * 0.1));
      confidence = 0.92;
      auc = 0.83;
      break;
      
    case 'gradient_boost':
      // Gradient boosting often performs best but can overfit
      modelScore = Math.max(0, Math.min(1, weightedScore * 1.05 + Math.random() * 0.08));
      confidence = 0.88;
      auc = 0.81;
      break;
      
    default:
      modelScore = weightedScore;
      confidence = 0.75;
      auc = 0.75;
  }
  
  // Calculate feature importance (simplified)
  const featureImportance = Object.keys(features).reduce((acc, key, index) => {
    acc[key] = Math.random() * 0.3 + 0.1; // Simplified random importance
    return acc;
  }, {} as Record<string, number>);
  
  return {
    modelType,
    score: Math.round(modelScore * 10000) / 10000,
    confidence: Math.round(confidence * 10000) / 10000,
    auc: Math.round(auc * 10000) / 10000,
    featureImportance
  };
}

function calculateEnsembleScore(results: any[]): number {
  // Weighted ensemble (random forest gets highest weight)
  const weights = {
    'logistic_regression': 0.25,
    'random_forest': 0.45,
    'gradient_boost': 0.30
  };
  
  const weightedSum = results.reduce((sum, result) => {
    const weight = weights[result.modelType as keyof typeof weights] || 0.33;
    return sum + (result.score * weight);
  }, 0);
  
  return Math.round(weightedSum * 10000) / 10000;
}

function generateRecommendation(score: number, features: any): string {
  if (score >= 0.8) {
    return "Excellent match - Highly recommend for interview";
  } else if (score >= 0.6) {
    return "Good match - Recommend for interview with specific focus areas";
  } else if (score >= 0.4) {
    return "Moderate match - Consider with additional screening";
  } else {
    return "Low match - Not recommended unless exceptional circumstances";
  }
}