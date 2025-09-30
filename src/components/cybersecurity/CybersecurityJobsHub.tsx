import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useCybersecurityInterview } from '@/hooks/useCybersecurityInterview';
import { useAuth } from '@/hooks/useAuth';
import { useIsMobile } from '@/hooks/use-mobile';
import { ElevenLabsDirectInterview } from '@/components/interview/ElevenLabsDirectInterview';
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
  MicOff,
  DollarSign,
  Globe,
  BarChart3,
  PieChart,
  ArrowUpRight,
  Briefcase,
  GraduationCap,
  AlertTriangle,
  Home,
  Star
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
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [selectedJobForInterview, setSelectedJobForInterview] = useState<JobListing | null>(null);
  
  const navigate = useNavigate();
  const { user } = useAuth();
  const isMobile = useIsMobile();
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
                          {isMobile ? (
                            <a 
                              href="tel:+14782427759"
                              className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-3 mt-2"
                            >
                              <Mic className="h-4 w-4 mr-2" />
                              Call for Interview
                            </a>
                          ) : (
                            <Button 
                              size="sm" 
                              className="mt-2"
                              onClick={() => {
                                setSelectedJobForInterview(job);
                                setShowInterviewModal(true);
                              }}
                            >
                              <Mic className="h-4 w-4 mr-2" />
                              Voice Interview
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
          {/* Key Statistics */}
          <div className="grid md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">33%</p>
                    <p className="text-sm text-muted-foreground">Job Growth Rate (2023-2033)</p>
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
                    <p className="text-2xl font-bold">180K</p>
                    <p className="text-sm text-muted-foreground">Current Jobs (2023)</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <DollarSign className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">$125K</p>
                    <p className="text-sm text-muted-foreground">Median Salary (2024)</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <AlertTriangle className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">59K</p>
                    <p className="text-sm text-muted-foreground">New Jobs by 2033</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Salary Insights by Role */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Salary Ranges by Role & Experience
              </CardTitle>
              <CardDescription>
                Average annual compensation in USD
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-3 text-sm text-muted-foreground uppercase tracking-wide">Security Analyst</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 bg-accent/10 rounded">
                        <span className="text-sm">Entry Level</span>
                        <span className="font-medium">$65K - $85K</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-accent/10 rounded">
                        <span className="text-sm">Mid Level</span>
                        <span className="font-medium">$85K - $110K</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-accent/10 rounded">
                        <span className="text-sm">Senior Level</span>
                        <span className="font-medium">$110K - $140K</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-3 text-sm text-muted-foreground uppercase tracking-wide">Security Engineer</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 bg-accent/10 rounded">
                        <span className="text-sm">Entry Level</span>
                        <span className="font-medium">$85K - $105K</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-accent/10 rounded">
                        <span className="text-sm">Mid Level</span>
                        <span className="font-medium">$105K - $135K</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-accent/10 rounded">
                        <span className="text-sm">Senior Level</span>
                        <span className="font-medium">$135K - $175K</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-6 mt-6">
                  <div>
                    <h4 className="font-semibold mb-3 text-sm text-muted-foreground uppercase tracking-wide">Security Architect</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 bg-accent/10 rounded">
                        <span className="text-sm">Mid Level</span>
                        <span className="font-medium">$125K - $155K</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-accent/10 rounded">
                        <span className="text-sm">Senior Level</span>
                        <span className="font-medium">$155K - $200K</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-accent/10 rounded">
                        <span className="text-sm">Expert Level</span>
                        <span className="font-medium">$200K - $250K+</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-3 text-sm text-muted-foreground uppercase tracking-wide">Security Manager</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 bg-accent/10 rounded">
                        <span className="text-sm">Mid Level</span>
                        <span className="font-medium">$115K - $145K</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-accent/10 rounded">
                        <span className="text-sm">Senior Level</span>
                        <span className="font-medium">$145K - $185K</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-accent/10 rounded">
                        <span className="text-sm">Executive</span>
                        <span className="font-medium">$185K - $300K+</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Geographic Insights */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Top Hiring Locations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-blue-600" />
                      <span className="font-medium">San Francisco Bay Area</span>
                    </div>
                    <Badge variant="outline">$120K - $180K</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-green-600" />
                      <span className="font-medium">Washington DC Metro</span>
                    </div>
                    <Badge variant="outline">$110K - $165K</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-purple-600" />
                      <span className="font-medium">New York City</span>
                    </div>
                    <Badge variant="outline">$115K - $170K</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-orange-600" />
                      <span className="font-medium">Austin, TX</span>
                    </div>
                    <Badge variant="outline">$95K - $145K</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Home className="h-4 w-4 text-teal-600" />
                      <span className="font-medium">Remote</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">+35% Growth</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  Work Arrangements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Hybrid</span>
                      <span className="font-medium">63%</span>
                    </div>
                    <div className="w-full bg-accent/20 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: '63%' }}></div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Remote</span>
                      <span className="font-medium">19%</span>
                    </div>
                    <div className="w-full bg-accent/20 rounded-full h-2">
                      <div className="bg-green-600 h-2 rounded-full" style={{ width: '19%' }}></div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>On-site</span>
                      <span className="font-medium">18%</span>
                    </div>
                    <div className="w-full bg-accent/20 rounded-full h-2">
                      <div className="bg-purple-600 h-2 rounded-full" style={{ width: '18%' }}></div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <ArrowUpRight className="h-4 w-4 inline mr-1" />
                    Most cybersecurity professionals work in hybrid arrangements
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Skills & Certifications */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Most In-Demand Skills
                </CardTitle>
                <CardDescription>Skills with highest job posting frequency</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                    <span className="font-medium">Cloud Security (AWS/Azure/GCP)</span>
                    <Badge className="bg-red-100 text-red-800">Critical</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                    <span className="font-medium">SIEM/SOAR Platforms</span>
                    <Badge className="bg-orange-100 text-orange-800">High</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                    <span className="font-medium">Threat Intelligence</span>
                    <Badge className="bg-yellow-100 text-yellow-800">Growing</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                    <span className="font-medium">Incident Response</span>
                    <Badge className="bg-red-100 text-red-800">Critical</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                    <span className="font-medium">Penetration Testing</span>
                    <Badge className="bg-orange-100 text-orange-800">High</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                    <span className="font-medium">Zero Trust Architecture</span>
                    <Badge className="bg-green-100 text-green-800">Emerging</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" />
                  Top Valued Certifications
                </CardTitle>
                <CardDescription>Certifications with highest salary impact</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                    <div>
                      <span className="font-medium">CISSP</span>
                      <div className="text-xs text-muted-foreground">+$15K salary boost</div>
                    </div>
                    <Star className="h-4 w-4 text-yellow-500" />
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                    <div>
                      <span className="font-medium">CISM</span>
                      <div className="text-xs text-muted-foreground">+$12K salary boost</div>
                    </div>
                    <Star className="h-4 w-4 text-yellow-500" />
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                    <div>
                      <span className="font-medium">AWS Security</span>
                      <div className="text-xs text-muted-foreground">+$18K salary boost</div>
                    </div>
                    <Star className="h-4 w-4 text-yellow-500" />
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                    <div>
                      <span className="font-medium">CEH</span>
                      <div className="text-xs text-muted-foreground">+$8K salary boost</div>
                    </div>
                    <Star className="h-4 w-4 text-yellow-500" />
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                    <div>
                      <span className="font-medium">GSEC</span>
                      <div className="text-xs text-muted-foreground">+$10K salary boost</div>
                    </div>
                    <Star className="h-4 w-4 text-yellow-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Industry Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Emerging Trends & Technologies</CardTitle>
              <CardDescription>
                Key developments shaping the cybersecurity landscape
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">High Demand Areas</h4>
                  <div className="flex items-center justify-between p-3 bg-accent/20 rounded-lg">
                    <span className="font-medium">AI/ML Security</span>
                    <Badge className="bg-red-100 text-red-800">Critical Need</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/20 rounded-lg">
                    <span className="font-medium">Cloud Security</span>
                    <Badge className="bg-red-100 text-red-800">Critical Need</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/20 rounded-lg">
                    <span className="font-medium">Zero Trust Architecture</span>
                    <Badge className="bg-orange-100 text-orange-800">High Demand</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/20 rounded-lg">
                    <span className="font-medium">IoT Security</span>
                    <Badge className="bg-yellow-100 text-yellow-800">Growing</Badge>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Emerging Technologies</h4>
                  <div className="flex items-center justify-between p-3 bg-accent/20 rounded-lg">
                    <span className="font-medium">Quantum Cryptography</span>
                    <Badge className="bg-blue-100 text-blue-800">Future Critical</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/20 rounded-lg">
                    <span className="font-medium">DevSecOps</span>
                    <Badge className="bg-green-100 text-green-800">High Demand</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/20 rounded-lg">
                    <span className="font-medium">Threat Hunting</span>
                    <Badge className="bg-yellow-100 text-yellow-800">Growing</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/20 rounded-lg">
                    <span className="font-medium">Security Automation</span>
                    <Badge className="bg-green-100 text-green-800">High Demand</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Employers */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Top Cybersecurity Employers
              </CardTitle>
              <CardDescription>Companies actively hiring cybersecurity professionals</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Technology</h4>
                  <div className="space-y-2">
                    <div className="p-2 bg-accent/10 rounded flex justify-between items-center">
                      <span className="text-sm">Microsoft</span>
                      <Badge variant="outline" className="text-xs">500+ openings</Badge>
                    </div>
                    <div className="p-2 bg-accent/10 rounded flex justify-between items-center">
                      <span className="text-sm">Amazon</span>
                      <Badge variant="outline" className="text-xs">400+ openings</Badge>
                    </div>
                    <div className="p-2 bg-accent/10 rounded flex justify-between items-center">
                      <span className="text-sm">Google</span>
                      <Badge variant="outline" className="text-xs">350+ openings</Badge>
                    </div>
                    <div className="p-2 bg-accent/10 rounded flex justify-between items-center">
                      <span className="text-sm">Cisco</span>
                      <Badge variant="outline" className="text-xs">300+ openings</Badge>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Financial</h4>
                  <div className="space-y-2">
                    <div className="p-2 bg-accent/10 rounded flex justify-between items-center">
                      <span className="text-sm">JPMorgan Chase</span>
                      <Badge variant="outline" className="text-xs">250+ openings</Badge>
                    </div>
                    <div className="p-2 bg-accent/10 rounded flex justify-between items-center">
                      <span className="text-sm">Bank of America</span>
                      <Badge variant="outline" className="text-xs">200+ openings</Badge>
                    </div>
                    <div className="p-2 bg-accent/10 rounded flex justify-between items-center">
                      <span className="text-sm">Wells Fargo</span>
                      <Badge variant="outline" className="text-xs">180+ openings</Badge>
                    </div>
                    <div className="p-2 bg-accent/10 rounded flex justify-between items-center">
                      <span className="text-sm">Capital One</span>
                      <Badge variant="outline" className="text-xs">150+ openings</Badge>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Government/Defense</h4>
                  <div className="space-y-2">
                    <div className="p-2 bg-accent/10 rounded flex justify-between items-center">
                      <span className="text-sm">Lockheed Martin</span>
                      <Badge variant="outline" className="text-xs">300+ openings</Badge>
                    </div>
                    <div className="p-2 bg-accent/10 rounded flex justify-between items-center">
                      <span className="text-sm">Raytheon</span>
                      <Badge variant="outline" className="text-xs">250+ openings</Badge>
                    </div>
                    <div className="p-2 bg-accent/10 rounded flex justify-between items-center">
                      <span className="text-sm">Booz Allen</span>
                      <Badge variant="outline" className="text-xs">400+ openings</Badge>
                    </div>
                    <div className="p-2 bg-accent/10 rounded flex justify-between items-center">
                      <span className="text-sm">CISA</span>
                      <Badge variant="outline" className="text-xs">100+ openings</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Interview Modal */}
      <Dialog open={showInterviewModal} onOpenChange={setShowInterviewModal}>
        <DialogContent className="max-w-4xl w-full max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>
              Voice Interview - {selectedJobForInterview?.title}
            </DialogTitle>
          </DialogHeader>
          
          {selectedJobForInterview && (
            <ElevenLabsDirectInterview
              jobId={selectedJobForInterview.id}
              onComplete={(result) => {
                console.log('Interview completed:', result);
                toast.success('Interview completed successfully!');
                setShowInterviewModal(false);
                setSelectedJobForInterview(null);
              }}
              onTranscriptUpdate={(entries) => {
                console.log('Transcript updated:', entries);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}