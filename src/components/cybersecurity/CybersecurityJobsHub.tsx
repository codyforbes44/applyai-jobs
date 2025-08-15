import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useCybersecurityInterview } from '@/hooks/useCybersecurityInterview';
import { useAuth } from '@/hooks/useAuth';
import { 
  Shield, 
  Search, 
  Target, 
  Brain, 
  Award, 
  Building, 
  MapPin, 
  Clock,
  ChevronRight,
  TrendingUp,
  Users,
  Zap,
  Mic,
  MicOff
} from 'lucide-react';

interface CybersecurityPosition {
  id: string;
  position_title: string;
  category: string;
  core_duties: string[];
  primary_skills: string[];
  secondary_skills: string[];
  soft_skills: string[];
  experience_level: string;
  certifications: string[];
  tools_technologies: string[];
}

interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  job_type: string;
  salary_range: string | null;
  description: string;
  requirements: string[];
  benefits: string[];
  created_at: string;
  status: string;
}

const experienceLevels = {
  entry: { label: 'Entry Level', color: 'bg-blue-100 text-blue-800' },
  mid: { label: 'Mid Level', color: 'bg-green-100 text-green-800' },
  senior: { label: 'Senior Level', color: 'bg-purple-100 text-purple-800' },
  expert: { label: 'Expert Level', color: 'bg-orange-100 text-orange-800' }
};

const categories = {
  analyst: { label: 'Security Analyst', icon: Search },
  engineer: { label: 'Security Engineer', icon: Shield },
  architect: { label: 'Security Architect', icon: Building },
  manager: { label: 'Security Manager', icon: Users }
};

export default function CybersecurityJobsHub() {
  const [taxonomyData, setTaxonomyData] = useState<CybersecurityPosition[]>([]);
  const [jobListings, setJobListings] = useState<JobListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isConnecting, activeInterview, conversation, startInterview, endInterview } = useCybersecurityInterview();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Check if user is authenticated
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        // Authenticated users get full data
        const { data: taxonomy, error: taxonomyError } = await supabase
          .from('cybersecurity_taxonomy')
          .select('*')
          .order('position_title');

        if (taxonomyError) throw taxonomyError;

        // Fetch active job listings (cybersecurity focused)
        const { data: jobs, error: jobsError } = await supabase
          .from('jobs')
          .select('*')
          .eq('status', 'active')
          .ilike('title', '%security%')
          .order('created_at', { ascending: false });

        if (jobsError) throw jobsError;

        setTaxonomyData(taxonomy || []);
        setJobListings(jobs || []);
      } else {
        // Unauthenticated users get limited preview data
        const { data: taxonomyPreviews, error: taxonomyError } = await supabase.rpc('get_public_taxonomy_previews', {
          p_limit: 10
        });

        const { data: jobPreviews, error: jobError } = await supabase.rpc('get_public_job_previews', {
          p_limit: 5
        });

        if (taxonomyError) throw taxonomyError;
        if (jobError) throw jobError;

        // Transform preview data to match expected structure
        const limitedTaxonomy = (taxonomyPreviews || []).map((item: any) => ({
          ...item,
          core_duties: ['Sign in to view full details'],
          primary_skills: ['Sign in to view skills'],
          secondary_skills: [],
          soft_skills: [],
          certifications: ['Sign in to view certifications'],
          tools_technologies: []
        }));

        const limitedJobs = (jobPreviews || []).map((job: any) => ({
          ...job,
          description: 'Sign in to view full job description',
          requirements: ['Sign in to view requirements'],
          benefits: ['Sign in to view benefits'],
          salary_range: 'Sign in to view salary'
        }));

        setTaxonomyData(limitedTaxonomy);
        setJobListings(limitedJobs);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load cybersecurity data');
    } finally {
      setLoading(false);
    }
  };

  const filteredTaxonomy = taxonomyData.filter(position => {
    const matchesCategory = selectedCategory === 'all' || position.category === selectedCategory;
    const matchesLevel = selectedLevel === 'all' || position.experience_level === selectedLevel;
    const matchesSearch = searchTerm === '' || 
      position.position_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      position.primary_skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesCategory && matchesLevel && matchesSearch;
  });

  const filteredJobs = jobListings.filter(job => {
    return searchTerm === '' || 
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.description.toLowerCase().includes(searchTerm.toLowerCase());
  });

  if (loading) {
    return <div className="text-center py-8">Loading cybersecurity hub...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-4">
          Cybersecurity Career Hub
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Explore cybersecurity career paths with AI-powered job matching, 
          comprehensive skill taxonomies, and industry-specific opportunities.
        </p>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search positions, skills, or companies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {Object.entries(categories).map(([key, cat]) => (
                  <SelectItem key={key} value={key}>{cat.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedLevel} onValueChange={setSelectedLevel}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Experience Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                {Object.entries(experienceLevels).map(([key, level]) => (
                  <SelectItem key={key} value={key}>{level.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="taxonomy" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="taxonomy">Career Taxonomy</TabsTrigger>
          <TabsTrigger value="jobs">Available Jobs</TabsTrigger>
          <TabsTrigger value="analytics">Market Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="taxonomy" className="space-y-6">
          <div className="grid gap-6">
            {filteredTaxonomy.map((position) => {
              const category = categories[position.category as keyof typeof categories];
              const experience = experienceLevels[position.experience_level as keyof typeof experienceLevels];
              const Icon = category?.icon || Shield;
              
              return (
                <Card key={position.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <Icon className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-xl">{position.position_title}</CardTitle>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline">{category?.label}</Badge>
                            <Badge className={experience?.color}>{experience?.label}</Badge>
                          </div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">
                        Core Duties ({position.core_duties.length})
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {position.core_duties.slice(0, 4).map((duty, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {duty}
                          </Badge>
                        ))}
                        {position.core_duties.length > 4 && (
                          <Badge variant="secondary" className="text-xs">
                            +{position.core_duties.length - 4} more
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">
                          <Target className="h-3 w-3 inline mr-1" />
                          Primary Skills
                        </h4>
                        <div className="flex flex-wrap gap-1">
                          {position.primary_skills.map((skill, index) => (
                            <Badge key={index} variant="default" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">
                          <Award className="h-3 w-3 inline mr-1" />
                          Certifications
                        </h4>
                        <div className="flex flex-wrap gap-1">
                          {position.certifications.map((cert, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {cert}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">
                        <Brain className="h-3 w-3 inline mr-1" />
                        Soft Skills
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {position.soft_skills.map((skill, index) => (
                          <Badge key={index} variant="secondary" className="text-xs bg-accent/30">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {filteredTaxonomy.length === 0 && (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">No positions match your current filters.</p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSelectedLevel('all');
                    setSearchTerm('');
                  }}
                >
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="jobs" className="space-y-6">
          {!user ? (
            <Card>
              <CardContent className="text-center py-12">
                <Shield className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Authentication Required</h3>
                <p className="text-muted-foreground mb-4">
                  Please sign in to access cybersecurity job listings and apply with AI-powered interviews.
                </p>
                <Button onClick={() => navigate('/auth')}>
                  Sign In to View Jobs
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid gap-6">
                {filteredJobs.map((job) => (
                  <Card key={job.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-xl">{job.title}</CardTitle>
                          <CardDescription className="flex items-center gap-4 mt-1">
                            <span className="flex items-center gap-1">
                              <Building className="h-3 w-3" />
                              {job.company}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {job.location}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {job.job_type}
                            </span>
                          </CardDescription>
                        </div>
                        <div className="text-right">
                          {job.salary_range && (
                            <p className="font-semibold text-primary">{job.salary_range}</p>
                          )}
                          {activeInterview === job.id ? (
                            <div className="flex flex-col gap-2 mt-2">
                              <div className="flex items-center gap-2 text-green-600">
                                <Mic className="h-4 w-4" />
                                <span className="text-sm font-medium">Interview Active</span>
                              </div>
                              <Button size="sm" variant="destructive" onClick={endInterview}>
                                End Interview
                              </Button>
                            </div>
                          ) : (
                            <Button 
                              size="sm" 
                              className="mt-2"
                              onClick={() => startInterview(job)}
                              disabled={isConnecting || activeInterview !== null}
                            >
                              {isConnecting ? (
                                <>
                                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                                  Connecting...
                                </>
                              ) : (
                                <>
                                  <Mic className="h-4 w-4 mr-2" />
                                  Apply with AI
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4 line-clamp-3">
                        {job.description}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {job.requirements.slice(0, 6).map((req, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {req}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredJobs.length === 0 && (
                <Card>
                  <CardContent className="text-center py-8">
                    <p className="text-muted-foreground">No cybersecurity jobs found matching your search.</p>
                    <Button variant="outline" className="mt-4" onClick={() => setSearchTerm('')}>
                      Clear Search
                    </Button>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">23%</p>
                    <p className="text-sm text-muted-foreground">Job Growth Rate</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">3.5M</p>
                    <p className="text-sm text-muted-foreground">Open Positions</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Zap className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">$103K</p>
                    <p className="text-sm text-muted-foreground">Avg. Salary</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Industry Insights</CardTitle>
              <CardDescription>
                Key trends and demands in cybersecurity
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-accent/20 rounded-lg">
                  <span className="font-medium">Cloud Security</span>
                  <Badge className="bg-green-100 text-green-800">High Demand</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-accent/20 rounded-lg">
                  <span className="font-medium">Zero Trust Architecture</span>
                  <Badge className="bg-green-100 text-green-800">High Demand</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-accent/20 rounded-lg">
                  <span className="font-medium">Threat Hunting</span>
                  <Badge className="bg-yellow-100 text-yellow-800">Growing</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-accent/20 rounded-lg">
                  <span className="font-medium">DevSecOps</span>
                  <Badge className="bg-green-100 text-green-800">High Demand</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}