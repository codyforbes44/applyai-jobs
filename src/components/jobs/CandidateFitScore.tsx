import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Target, TrendingUp, Brain, Clock } from 'lucide-react';

interface Job {
  id: string;
  title: string;
  requirements: string[];
  description: string;
  job_type: string;
}

interface CandidateFitScoreProps {
  job: Job;
  className?: string;
}

interface FitAnalysis {
  overallScore: number;
  skillsMatch: number;
  experienceMatch: number;
  typeMatch: number;
  estimatedDuration: number;
  insights: string[];
}

const CandidateFitScore = ({ job, className }: CandidateFitScoreProps) => {
  const [fitAnalysis, setFitAnalysis] = useState<FitAnalysis | null>(null);
  const [loading, setLoading] = useState(true);

  // Simulate fit analysis calculation
  useEffect(() => {
    const calculateFitScore = () => {
      // In a real app, this would analyze user profile against job requirements
      // For demo purposes, we'll generate realistic-looking scores
      
      const mockUserProfile = {
        skills: ['JavaScript', 'React', 'Node.js', 'Python', 'SQL'],
        experience: 3,
        preferredType: 'full-time'
      };

      // Calculate skills match based on job requirements
      const jobSkills = job.requirements.join(' ').toLowerCase();
      const userSkills = mockUserProfile.skills.map(s => s.toLowerCase());
      const skillMatches = userSkills.filter(skill => 
        jobSkills.includes(skill) || 
        jobSkills.includes(skill.substring(0, 4)) // Partial match
      ).length;
      const skillsMatch = Math.min((skillMatches / Math.max(userSkills.length, 1)) * 100, 100);

      // Experience match (simplified)
      const experienceMatch = Math.min(mockUserProfile.experience * 20, 100);

      // Job type match
      const typeMatch = job.job_type === mockUserProfile.preferredType ? 100 : 70;

      // Overall score
      const overallScore = Math.round((skillsMatch * 0.4 + experienceMatch * 0.4 + typeMatch * 0.2));

      // Estimated interview duration based on complexity
      const baseDuration = 25; // minutes
      const complexityMultiplier = job.requirements.length > 5 ? 1.3 : 1.0;
      const estimatedDuration = Math.round(baseDuration * complexityMultiplier);

      // Generate insights
      const insights = [];
      if (skillsMatch > 80) insights.push("Strong technical skill alignment");
      if (skillsMatch < 50) insights.push("Consider skill development opportunities");
      if (experienceMatch > 70) insights.push("Experience level well-suited for role");
      if (typeMatch === 100) insights.push("Perfect job type match");
      
      setFitAnalysis({
        overallScore,
        skillsMatch: Math.round(skillsMatch),
        experienceMatch: Math.round(experienceMatch),
        typeMatch: Math.round(typeMatch),
        estimatedDuration,
        insights
      });
      
      setLoading(false);
    };

    const timer = setTimeout(calculateFitScore, 800); // Simulate API call
    return () => clearTimeout(timer);
  }, [job]);

  if (loading || !fitAnalysis) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="h-4 w-4 text-primary animate-pulse" />
            <span className="text-sm font-medium">Analyzing fit...</span>
          </div>
          <div className="space-y-2">
            <div className="h-2 bg-accent rounded animate-pulse" />
            <div className="h-2 bg-accent rounded animate-pulse w-3/4" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning";
    return "text-destructive";
  };

  const getScoreVariant = (score: number) => {
    if (score >= 80) return "default";
    if (score >= 60) return "secondary";
    return "outline";
  };

  return (
    <Card className={className}>
      <CardContent className="p-4 space-y-3">
        {/* Overall Score */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Candidate Fit</span>
          </div>
          <Badge variant={getScoreVariant(fitAnalysis.overallScore)} className={getScoreColor(fitAnalysis.overallScore)}>
            {fitAnalysis.overallScore}% match
          </Badge>
        </div>

        {/* Detailed Scores */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span>Skills Match</span>
            <span className={getScoreColor(fitAnalysis.skillsMatch)}>{fitAnalysis.skillsMatch}%</span>
          </div>
          <Progress value={fitAnalysis.skillsMatch} className="h-1.5" />
          
          <div className="flex justify-between text-xs">
            <span>Experience</span>
            <span className={getScoreColor(fitAnalysis.experienceMatch)}>{fitAnalysis.experienceMatch}%</span>
          </div>
          <Progress value={fitAnalysis.experienceMatch} className="h-1.5" />
        </div>

        {/* Estimated Duration */}
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            Interview Est.
          </div>
          <span className="text-xs font-medium">{fitAnalysis.estimatedDuration} min</span>
        </div>

        {/* Key Insights */}
        {fitAnalysis.insights.length > 0 && (
          <div className="pt-2 border-t border-border/50">
            <div className="flex items-center gap-1 mb-1">
              <TrendingUp className="h-3 w-3 text-primary" />
              <span className="text-xs font-medium">Key Insights</span>
            </div>
            <div className="space-y-1">
              {fitAnalysis.insights.slice(0, 2).map((insight, index) => (
                <p key={index} className="text-xs text-muted-foreground">• {insight}</p>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CandidateFitScore;