
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { AIService } from "@/utils/aiService";
import { Brain, Zap, Target, FileText, Users, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const AdvancedAIControls = () => {
  const [optimizingJob, setOptimizingJob] = useState(false);
  const [testingMatch, setTestingMatch] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [industry, setIndustry] = useState("");
  const [optimizedResult, setOptimizedResult] = useState<any>(null);
  const { toast } = useToast();

  const handleOptimizeJobDescription = async () => {
    if (!jobDescription.trim()) {
      toast({
        title: "Error",
        description: "Please enter a job description to optimize",
        variant: "destructive",
      });
      return;
    }

    setOptimizingJob(true);
    try {
      const result = await AIService.optimizeJobDescription(jobDescription, industry);
      setOptimizedResult(result);
      toast({
        title: "Success",
        description: "Job description optimized successfully",
      });
    } catch (error) {
      console.error('Optimization failed:', error);
      toast({
        title: "Error",
        description: "Failed to optimize job description",
        variant: "destructive",
      });
    } finally {
      setOptimizingJob(false);
    }
  };

  const testCandidateMatching = async () => {
    setTestingMatch(true);
    try {
      const mockCandidate = {
        name: "Test Candidate",
        email: "test@example.com",
        skills: ["JavaScript", "React", "Node.js"],
        experience: "3 years",
        education: "Computer Science Degree"
      };
      
      const mockJob = {
        title: "Full Stack Developer",
        company: "Tech Company",
        requirements: ["JavaScript", "React", "Database"],
        experience_level: "Mid-level",
        industry: "Technology"
      };

      const result = await AIService.performJobMatch(mockCandidate, mockJob);
      
      toast({
        title: "Matching Test Complete",
        description: `Overall match: ${result.overallMatch}% with ${result.confidence || 0}% confidence`,
      });
      
      console.log('Matching result:', result);
    } catch (error) {
      console.error('Matching test failed:', error);
      toast({
        title: "Error",
        description: "Failed to test candidate matching",
        variant: "destructive",
      });
    } finally {
      setTestingMatch(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            <CardTitle>Advanced AI Tools</CardTitle>
          </div>
          <CardDescription>
            Leverage AI for job optimization, candidate matching, and intelligent insights
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Button 
              onClick={testCandidateMatching}
              disabled={testingMatch}
              variant="outline"
              className="h-20 flex-col"
            >
              <Target className="h-6 w-6 mb-2" />
              {testingMatch ? "Testing..." : "Test Matching"}
            </Button>

            <Button 
              onClick={() => {}}
              variant="outline"
              className="h-20 flex-col"
            >
              <Users className="h-6 w-6 mb-2" />
              Bulk Analysis
            </Button>

            <Button 
              onClick={() => {}}
              variant="outline"
              className="h-20 flex-col"
            >
              <TrendingUp className="h-6 w-6 mb-2" />
              Performance Insights
            </Button>

            <Button 
              onClick={() => {}}
              variant="outline"
              className="h-20 flex-col"
            >
              <Zap className="h-6 w-6 mb-2" />
              Auto-Screening
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <CardTitle>Job Description Optimizer</CardTitle>
          </div>
          <CardDescription>
            Use AI to create more inclusive, engaging job descriptions that attract top talent
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="industry">Industry</Label>
            <Select value={industry} onValueChange={setIndustry}>
              <SelectTrigger>
                <SelectValue placeholder="Select industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="technology">Technology</SelectItem>
                <SelectItem value="healthcare">Healthcare</SelectItem>
                <SelectItem value="finance">Finance</SelectItem>
                <SelectItem value="education">Education</SelectItem>
                <SelectItem value="retail">Retail</SelectItem>
                <SelectItem value="manufacturing">Manufacturing</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="job-description">Job Description</Label>
            <Textarea
              id="job-description"
              placeholder="Paste your job description here for optimization..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={8}
            />
          </div>

          <Button 
            onClick={handleOptimizeJobDescription}
            disabled={optimizingJob}
            className="w-full"
          >
            {optimizingJob ? "Optimizing..." : "Optimize Job Description"}
          </Button>

          {optimizedResult && (
            <div className="mt-6 space-y-4">
              <div className="flex gap-2">
                <Badge variant="default">
                  Inclusivity: {optimizedResult.inclusivityScore}%
                </Badge>
                <Badge variant="secondary">
                  Engagement: {optimizedResult.engagementScore}%
                </Badge>
              </div>

              <div className="space-y-2">
                <Label>Optimized Description</Label>
                <Textarea
                  value={optimizedResult.optimizedDescription}
                  readOnly
                  rows={12}
                  className="bg-muted"
                />
              </div>

              {optimizedResult.improvements && (
                <div className="space-y-2">
                  <Label>Key Improvements</Label>
                  <ul className="list-disc pl-5 space-y-1">
                    {optimizedResult.improvements.map((improvement: string, index: number) => (
                      <li key={index} className="text-sm text-muted-foreground">
                        {improvement}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {optimizedResult.keywords && optimizedResult.keywords.length > 0 && (
                <div className="space-y-2">
                  <Label>Optimized Keywords</Label>
                  <div className="flex flex-wrap gap-1">
                    {optimizedResult.keywords.map((keyword: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdvancedAIControls;
