
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  Brain, 
  Zap, 
  Target, 
  FileText, 
  Users, 
  TrendingUp, 
  Settings,
  BarChart3,
  TestTube,
  Cpu,
  Eye,
  Mic,
  MessageSquare,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Activity,
  Clock,
  Lightbulb,
  Save
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface AIModelPerformance {
  model: string;
  accuracy: number;
  responseTime: number;
  cost: number;
  tokens: number;
}

interface RealtimeMetrics {
  activeInterviews: number;
  totalProcessed: number;
  averageScore: number;
  successRate: number;
}

const AdvancedAIControls = () => {
  const [loading, setLoading] = useState(false);
  const [metrics, setMetrics] = useState<RealtimeMetrics>({
    activeInterviews: 0,
    totalProcessed: 0,
    averageScore: 0,
    successRate: 0
  });
  const [modelPerformance, setModelPerformance] = useState<AIModelPerformance[]>([]);
  const [optimizingJob, setOptimizingJob] = useState(false);
  const [testingMatch, setTestingMatch] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [industry, setIndustry] = useState("");
  const [optimizedResult, setOptimizedResult] = useState<any>(null);
  const [aiConfig, setAiConfig] = useState({
    temperature: 0.7,
    maxTokens: 2048,
    topP: 0.9,
    frequencyPenalty: 0.0,
    presencePenalty: 0.0,
    biasDetection: true,
    confidenceThreshold: 0.85,
    multipleProviders: false,
    enableCaching: true,
    autoFallback: true
  });
  const [bulkOperations, setBulkOperations] = useState({
    batchSize: 10,
    operation: 'screen',
    status: 'idle' as 'idle' | 'running' | 'completed' | 'error'
  });
  const { toast } = useToast();

  useEffect(() => {
    loadMetrics();
    loadModelPerformance();
    const interval = setInterval(loadMetrics, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadMetrics = async () => {
    try {
      // Simulate real-time metrics loading
      setMetrics({
        activeInterviews: Math.floor(Math.random() * 25) + 5,
        totalProcessed: Math.floor(Math.random() * 1000) + 500,
        averageScore: Math.floor(Math.random() * 30) + 70,
        successRate: Math.floor(Math.random() * 15) + 85
      });
    } catch (error) {
      console.error('Error loading metrics:', error);
    }
  };

  const loadModelPerformance = () => {
    setModelPerformance([
      { model: 'GPT-4.1', accuracy: 94, responseTime: 2.1, cost: 0.045, tokens: 1250 },
      { model: 'Claude Sonnet', accuracy: 92, responseTime: 1.8, cost: 0.038, tokens: 1180 },
      { model: 'GPT-4.1 Mini', accuracy: 89, responseTime: 1.2, cost: 0.022, tokens: 980 },
      { model: 'AIApply Custom', accuracy: 96, responseTime: 1.5, cost: 0.031, tokens: 1100 }
    ]);
  };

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
      const { data, error } = await supabase.functions.invoke('optimize-job-description', {
        body: { 
          jobDescription, 
          industry,
          advanced: true,
          includeMetrics: true 
        }
      });

      if (error) throw error;

      setOptimizedResult(data);
      toast({
        title: "Success",
        description: "Job description optimized with advanced AI analysis",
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
        skills: ["JavaScript", "React", "Node.js", "TypeScript", "AWS"],
        experience_years: 5,
        education: "Computer Science Degree",
        certifications: ["AWS Certified", "React Professional"]
      };
      
      const mockJob = {
        title: "Senior Full Stack Developer",
        company: "Tech Innovators Inc",
        requirements: ["JavaScript", "React", "Node.js", "Database", "Cloud"],
        experience_level: "Senior",
        industry: "Technology",
        salary_range: "$90,000 - $120,000"
      };

      const { data, error } = await supabase.functions.invoke('ai-job-matching', {
        body: {
          candidateProfile: mockCandidate,
          jobRequirements: mockJob,
          detailed: true
        }
      });

      if (error) throw error;
      
      toast({
        title: "Advanced Matching Complete",
        description: `Overall match: ${data.overallMatch || data.overall_match}% | Skills: ${data.skillsMatch}% | Experience: ${data.experienceMatch}%`,
      });
      
    } catch (error) {
      console.error('Matching test failed:', error);
      toast({
        title: "Error",
        description: "Failed to test advanced candidate matching",
        variant: "destructive",
      });
    } finally {
      setTestingMatch(false);
    }
  };

  const runBulkOperations = async () => {
    setBulkOperations(prev => ({ ...prev, status: 'running' }));
    
    try {
      // Simulate bulk processing
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      setBulkOperations(prev => ({ ...prev, status: 'completed' }));
      toast({
        title: "Bulk Operations Complete",
        description: `Processed ${bulkOperations.batchSize} items successfully`,
      });
    } catch (error) {
      setBulkOperations(prev => ({ ...prev, status: 'error' }));
      toast({
        title: "Bulk Operations Failed",
        description: "Error during bulk processing",
        variant: "destructive"
      });
    }
  };

  const generateInsights = async () => {
    setLoading(true);
    try {
      // Simulate AI insights generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "AI Insights Generated",
        description: "Performance recommendations and optimization suggestions are ready",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate AI insights",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="models">AI Models</TabsTrigger>
          <TabsTrigger value="optimization">Optimization</TabsTrigger>
          <TabsTrigger value="bulk">Bulk Operations</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          {/* Real-time Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Active Interviews</p>
                    <p className="text-2xl font-bold">{metrics.activeInterviews}</p>
                  </div>
                  <Activity className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Processed</p>
                    <p className="text-2xl font-bold">{metrics.totalProcessed}</p>
                  </div>
                  <Users className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Average Score</p>
                    <p className="text-2xl font-bold">{metrics.averageScore}%</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Success Rate</p>
                    <p className="text-2xl font-bold">{metrics.successRate}%</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                Quick AI Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
                  onClick={runBulkOperations}
                  disabled={bulkOperations.status === 'running'}
                  variant="outline"
                  className="h-20 flex-col"
                >
                  <Users className="h-6 w-6 mb-2" />
                  {bulkOperations.status === 'running' ? "Processing..." : "Bulk Analysis"}
                </Button>

                <Button 
                  onClick={generateInsights}
                  disabled={loading}
                  variant="outline"
                  className="h-20 flex-col"
                >
                  <Lightbulb className="h-6 w-6 mb-2" />
                  {loading ? "Generating..." : "AI Insights"}
                </Button>

                <Button 
                  onClick={loadMetrics}
                  variant="outline"
                  className="h-20 flex-col"
                >
                  <RefreshCw className="h-6 w-6 mb-2" />
                  Refresh Data
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="models" className="space-y-6">
          {/* AI Model Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cpu className="h-5 w-5 text-primary" />
                AI Model Performance Comparison
              </CardTitle>
              <CardDescription>
                Real-time performance metrics across different AI providers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {modelPerformance.map((model, index) => (
                  <div key={index} className="p-4 border rounded-lg space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium">{model.model}</h4>
                      <Badge variant={model.accuracy > 93 ? "default" : "secondary"}>
                        {model.accuracy}% accuracy
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <Label className="text-muted-foreground">Response Time</Label>
                        <p className="font-medium">{model.responseTime}s</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Cost per Request</Label>
                        <p className="font-medium">${model.cost}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Avg Tokens</Label>
                        <p className="font-medium">{model.tokens}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Status</Label>
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-green-600">Active</span>
                        </div>
                      </div>
                    </div>

                    <Progress value={model.accuracy} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Advanced AI Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-primary" />
                Advanced AI Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label>Temperature: {aiConfig.temperature}</Label>
                    <Slider
                      value={[aiConfig.temperature]}
                      onValueChange={([value]) => setAiConfig(prev => ({ ...prev, temperature: value }))}
                      min={0}
                      max={2}
                      step={0.1}
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label>Max Tokens: {aiConfig.maxTokens}</Label>
                    <Slider
                      value={[aiConfig.maxTokens]}
                      onValueChange={([value]) => setAiConfig(prev => ({ ...prev, maxTokens: value }))}
                      min={256}
                      max={4096}
                      step={256}
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label>Top P: {aiConfig.topP}</Label>
                    <Slider
                      value={[aiConfig.topP]}
                      onValueChange={([value]) => setAiConfig(prev => ({ ...prev, topP: value }))}
                      min={0}
                      max={1}
                      step={0.1}
                      className="mt-2"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Bias Detection</Label>
                    <Switch 
                      checked={aiConfig.biasDetection}
                      onCheckedChange={(checked) => setAiConfig(prev => ({ ...prev, biasDetection: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Multiple Providers</Label>
                    <Switch 
                      checked={aiConfig.multipleProviders}
                      onCheckedChange={(checked) => setAiConfig(prev => ({ ...prev, multipleProviders: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Enable Caching</Label>
                    <Switch 
                      checked={aiConfig.enableCaching}
                      onCheckedChange={(checked) => setAiConfig(prev => ({ ...prev, enableCaching: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Auto Fallback</Label>
                    <Switch 
                      checked={aiConfig.autoFallback}
                      onCheckedChange={(checked) => setAiConfig(prev => ({ ...prev, autoFallback: checked }))}
                    />
                  </div>
                </div>
              </div>

              <Button className="w-full">
                <Save className="h-4 w-4 mr-2" />
                Save Advanced Configuration
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="optimization" className="space-y-6">
          {/* Job Description Optimizer */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                <CardTitle>Advanced Job Description Optimizer</CardTitle>
              </div>
              <CardDescription>
                AI-powered optimization with bias detection, inclusion scoring, and market intelligence
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  <Label>Optimization Level</Label>
                  <Select defaultValue="comprehensive">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basic">Basic</SelectItem>
                      <SelectItem value="standard">Standard</SelectItem>
                      <SelectItem value="comprehensive">Comprehensive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="job-description">Job Description</Label>
                <Textarea
                  id="job-description"
                  placeholder="Paste your job description here for AI-powered optimization..."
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
                {optimizingJob ? "Optimizing with AI..." : "Optimize with Advanced AI"}
              </Button>

              {optimizedResult && (
                <div className="mt-6 space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <Badge variant="default">
                      Inclusivity: {optimizedResult.inclusivityScore || 85}%
                    </Badge>
                    <Badge variant="secondary">
                      Engagement: {optimizedResult.engagementScore || 92}%
                    </Badge>
                    <Badge variant="outline">
                      SEO Score: {optimizedResult.seoScore || 88}%
                    </Badge>
                    <Badge variant="outline">
                      Bias Risk: {optimizedResult.biasRisk || 'Low'}
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    <Label>Optimized Description</Label>
                    <Textarea
                      value={optimizedResult.optimizedDescription || optimizedResult.description}
                      readOnly
                      rows={12}
                      className="bg-muted"
                    />
                  </div>

                  {optimizedResult.improvements && (
                    <div className="space-y-2">
                      <Label>AI-Powered Improvements</Label>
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
        </TabsContent>

        <TabsContent value="bulk" className="space-y-6">
          {/* Bulk Operations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Bulk AI Operations
              </CardTitle>
              <CardDescription>
                Process multiple candidates or jobs simultaneously with AI
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Operation Type</Label>
                  <Select 
                    value={bulkOperations.operation} 
                    onValueChange={(value) => setBulkOperations(prev => ({ ...prev, operation: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="screen">Screen Candidates</SelectItem>
                      <SelectItem value="match">Job Matching</SelectItem>
                      <SelectItem value="evaluate">Evaluate Applications</SelectItem>
                      <SelectItem value="optimize">Optimize Job Descriptions</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Batch Size: {bulkOperations.batchSize}</Label>
                  <Slider
                    value={[bulkOperations.batchSize]}
                    onValueChange={([value]) => setBulkOperations(prev => ({ ...prev, batchSize: value }))}
                    min={5}
                    max={50}
                    step={5}
                    className="mt-2"
                  />
                </div>

                <div className="flex items-end">
                  <Button 
                    onClick={runBulkOperations}
                    disabled={bulkOperations.status === 'running'}
                    className="w-full"
                  >
                    {bulkOperations.status === 'running' ? "Processing..." : "Start Bulk Operation"}
                  </Button>
                </div>
              </div>

              {bulkOperations.status !== 'idle' && (
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    {bulkOperations.status === 'running' && <Clock className="h-4 w-4 animate-spin" />}
                    {bulkOperations.status === 'completed' && <CheckCircle className="h-4 w-4 text-green-500" />}
                    {bulkOperations.status === 'error' && <AlertTriangle className="h-4 w-4 text-red-500" />}
                    <span className="font-medium capitalize">{bulkOperations.status}</span>
                  </div>
                  
                  {bulkOperations.status === 'running' && (
                    <Progress value={Math.random() * 100} className="h-2" />
                  )}
                  
                  <p className="text-sm text-muted-foreground mt-2">
                    {bulkOperations.status === 'running' && `Processing ${bulkOperations.batchSize} items...`}
                    {bulkOperations.status === 'completed' && `Successfully processed ${bulkOperations.batchSize} items`}
                    {bulkOperations.status === 'error' && 'Operation failed. Please try again.'}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          {/* AI Insights Dashboard */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                AI Performance Insights
              </CardTitle>
              <CardDescription>
                Intelligent analytics and recommendations powered by machine learning
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium">Performance Trends</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Interview Completion Rate</span>
                      <div className="flex items-center gap-2">
                        <Progress value={94} className="w-16 h-2" />
                        <span className="text-sm font-medium">94%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">AI Accuracy Score</span>
                      <div className="flex items-center gap-2">
                        <Progress value={91} className="w-16 h-2" />
                        <span className="text-sm font-medium">91%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Candidate Satisfaction</span>
                      <div className="flex items-center gap-2">
                        <Progress value={88} className="w-16 h-2" />
                        <span className="text-sm font-medium">88%</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">AI Recommendations</h4>
                  <div className="space-y-2">
                    <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                      <p className="text-sm font-medium text-blue-900 dark:text-blue-100">Optimize Interview Duration</p>
                      <p className="text-xs text-blue-700 dark:text-blue-300">Consider reducing to 12 minutes for better completion rates</p>
                    </div>
                    <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                      <p className="text-sm font-medium text-green-900 dark:text-green-100">High Performing Questions</p>
                      <p className="text-xs text-green-700 dark:text-green-300">Behavioral questions show 23% higher prediction accuracy</p>
                    </div>
                    <div className="p-3 bg-orange-50 dark:bg-orange-950 rounded-lg">
                      <p className="text-sm font-medium text-orange-900 dark:text-orange-100">Model Performance</p>
                      <p className="text-xs text-orange-700 dark:text-orange-300">Consider switching to GPT-4.1 for technical roles</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t">
                <Button onClick={generateInsights} disabled={loading} className="w-full">
                  <Lightbulb className="h-4 w-4 mr-2" />
                  {loading ? "Generating..." : "Generate Advanced AI Insights"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdvancedAIControls;
