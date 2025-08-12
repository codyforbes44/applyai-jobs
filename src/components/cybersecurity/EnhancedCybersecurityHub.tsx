import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Users, 
  Target, 
  Award, 
  BookOpen, 
  TrendingUp, 
  DollarSign, 
  GraduationCap,
  Star,
  Clock,
  CheckCircle,
  ArrowRight,
  User,
  Rocket
} from "lucide-react";

export default function EnhancedCybersecurityHub() {
  const [activeView, setActiveView] = useState("paths");

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Cybersecurity Career Hub</h1>
          <p className="text-muted-foreground">
            Comprehensive career development and learning platform
          </p>
        </div>
        <Button className="flex items-center gap-2">
          <Rocket className="h-4 w-4" />
          Launch Career Assistant
        </Button>
      </div>

      <Tabs value={activeView} onValueChange={setActiveView} className="space-y-6">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="paths">Career Paths</TabsTrigger>
          <TabsTrigger value="progress">My Progress</TabsTrigger>
          <TabsTrigger value="certifications">Certifications</TabsTrigger>
          <TabsTrigger value="learning">Learning Paths</TabsTrigger>
          <TabsTrigger value="mentorship">Mentorship</TabsTrigger>
          <TabsTrigger value="salary">Salary Data</TabsTrigger>
          <TabsTrigger value="training">Training</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="paths" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Career Paths */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Security Analyst
                </CardTitle>
                <CardDescription>Entry to Senior Level</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Progress</span>
                    <span>65%</span>
                  </div>
                  <Progress value={65} />
                  <div className="flex gap-2">
                    <Badge variant="secondary">SOC</Badge>
                    <Badge variant="secondary">SIEM</Badge>
                    <Badge variant="secondary">Incident Response</Badge>
                  </div>
                  <Button className="w-full">Continue Path</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Penetration Tester
                </CardTitle>
                <CardDescription>Ethical Hacking Track</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Progress</span>
                    <span>30%</span>
                  </div>
                  <Progress value={30} />
                  <div className="flex gap-2">
                    <Badge variant="secondary">OSCP</Badge>
                    <Badge variant="secondary">Kali Linux</Badge>
                    <Badge variant="secondary">Web App Testing</Badge>
                  </div>
                  <Button className="w-full" variant="outline">
                    Start Path
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Security Architect
                </CardTitle>
                <CardDescription>Advanced Design Role</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Progress</span>
                    <span>10%</span>
                  </div>
                  <Progress value={10} />
                  <div className="flex gap-2">
                    <Badge variant="secondary">SABSA</Badge>
                    <Badge variant="secondary">Zero Trust</Badge>
                    <Badge variant="secondary">Cloud Security</Badge>
                  </div>
                  <Button className="w-full" variant="outline">
                    Explore Path
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="progress" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Overall Progress</CardTitle>
                <CardDescription>Your cybersecurity journey</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span>Security Analyst Path</span>
                      <span>65%</span>
                    </div>
                    <Progress value={65} />
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span>CompTIA Security+</span>
                      <span>80%</span>
                    </div>
                    <Progress value={80} />
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span>Hands-on Labs</span>
                      <span>45%</span>
                    </div>
                    <Progress value={45} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Achievements</CardTitle>
                <CardDescription>Your latest milestones</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <div>
                      <p className="font-medium">Network Security Fundamentals</p>
                      <p className="text-sm text-muted-foreground">Completed 2 days ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <div>
                      <p className="font-medium">SIEM Configuration Lab</p>
                      <p className="text-sm text-muted-foreground">Completed 5 days ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Star className="h-5 w-5 text-yellow-500" />
                    <div>
                      <p className="font-medium">Top 10% in Security Quiz</p>
                      <p className="text-sm text-muted-foreground">1 week ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="certifications" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  CompTIA Security+
                </CardTitle>
                <CardDescription>Entry-level certification</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">In Progress</Badge>
                    <span className="text-sm">80% complete</span>
                  </div>
                  <Progress value={80} />
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Next exam: March 15, 2024</p>
                    <p className="text-sm text-muted-foreground">Estimated study time: 20 hours</p>
                  </div>
                  <Button className="w-full">Continue Studying</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  CISSP
                </CardTitle>
                <CardDescription>Advanced certification</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">Planned</Badge>
                    <span className="text-sm">Prerequisites needed</span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium">5 years experience required</p>
                    <p className="text-sm text-muted-foreground">Current: 2.5 years</p>
                  </div>
                  <Button className="w-full" variant="outline">
                    View Requirements
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  CEH
                </CardTitle>
                <CardDescription>Ethical Hacking</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">Available</Badge>
                    <span className="text-sm">Can start now</span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Duration: 3-4 months</p>
                    <p className="text-sm text-muted-foreground">Hands-on focused</p>
                  </div>
                  <Button className="w-full" variant="outline">
                    Start Preparation
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="learning" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Current Learning Path
                </CardTitle>
                <CardDescription>Security Operations Center (SOC) Analyst</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Module 1: Network Fundamentals</span>
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Module 2: SIEM Tools</span>
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Module 3: Incident Response</span>
                      <Clock className="h-4 w-4 text-blue-500" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Module 4: Threat Hunting</span>
                      <div className="h-4 w-4 rounded-full border-2 border-muted" />
                    </div>
                  </div>
                  <Button className="w-full">
                    Continue Module 3
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recommended Paths</CardTitle>
                <CardDescription>Based on your progress</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-medium">Cloud Security Fundamentals</h4>
                    <p className="text-sm text-muted-foreground">AWS, Azure security basics</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="secondary">8 weeks</Badge>
                      <Badge variant="secondary">Beginner</Badge>
                    </div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-medium">Malware Analysis</h4>
                    <p className="text-sm text-muted-foreground">Static and dynamic analysis</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="secondary">12 weeks</Badge>
                      <Badge variant="secondary">Advanced</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="mentorship" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Sarah Chen
                </CardTitle>
                <CardDescription>Senior Security Analyst @ Microsoft</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge>SOC</Badge>
                    <Badge>SIEM</Badge>
                    <Badge>Azure</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm">4.9/5 (127 reviews)</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    10+ years experience in enterprise security
                  </p>
                  <Button className="w-full">Request Mentorship</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Marcus Rodriguez
                </CardTitle>
                <CardDescription>Penetration Tester @ CrowdStrike</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge>Pen Testing</Badge>
                    <Badge>OSCP</Badge>
                    <Badge>Web Security</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm">4.8/5 (89 reviews)</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Specialized in application security testing
                  </p>
                  <Button className="w-full">Request Mentorship</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>My Mentorship</CardTitle>
                <CardDescription>Current mentor relationship</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">Alex Thompson</p>
                      <p className="text-sm text-muted-foreground">Security Manager</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Next session: Tomorrow 3:00 PM</p>
                    <p className="text-sm text-muted-foreground">Topic: Career progression planning</p>
                  </div>
                  <Button className="w-full">Join Session</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="salary" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Security Analyst
                </CardTitle>
                <CardDescription>Entry to Mid-level</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center">
                    <p className="text-2xl font-bold">$65K - $95K</p>
                    <p className="text-sm text-muted-foreground">Average salary range</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Entry (0-2 years)</span>
                      <span className="text-sm font-medium">$55K - $70K</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Mid (3-5 years)</span>
                      <span className="text-sm font-medium">$70K - $95K</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Senior (5+ years)</span>
                      <span className="text-sm font-medium">$90K - $120K</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Market Trends
                </CardTitle>
                <CardDescription>Industry insights</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      +12% Growth
                    </Badge>
                    <span className="text-sm">Year over year</span>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">High Demand Skills:</p>
                    <div className="flex flex-wrap gap-1">
                      <Badge variant="outline">Cloud Security</Badge>
                      <Badge variant="outline">Zero Trust</Badge>
                      <Badge variant="outline">DevSecOps</Badge>
                      <Badge variant="outline">AI/ML Security</Badge>
                    </div>
                  </div>
                  <Button className="w-full" variant="outline">
                    View Full Report
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Salary Calculator</CardTitle>
                <CardDescription>Estimate your potential earnings</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium">Experience Level</label>
                    <Input placeholder="e.g., 3 years" className="mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Location</label>
                    <Input placeholder="e.g., San Francisco, CA" className="mt-1" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Skills</label>
                    <Input placeholder="e.g., SIEM, Python, AWS" className="mt-1" />
                  </div>
                  <Button className="w-full">Calculate Salary</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="training" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" />
                  Live Training Sessions
                </CardTitle>
                <CardDescription>Interactive expert-led sessions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium">Advanced Threat Hunting</h4>
                        <p className="text-sm text-muted-foreground">
                          Expert: Dr. Emily Watson
                        </p>
                      </div>
                      <Badge>Live</Badge>
                    </div>
                    <p className="text-sm mt-2">March 20, 2024 • 2:00 PM EST</p>
                    <Button className="w-full mt-2" size="sm">
                      Register Now
                    </Button>
                  </div>
                  
                  <div className="p-3 border rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium">Zero Trust Architecture</h4>
                        <p className="text-sm text-muted-foreground">
                          Expert: Michael Chen
                        </p>
                      </div>
                      <Badge variant="outline">Upcoming</Badge>
                    </div>
                    <p className="text-sm mt-2">March 25, 2024 • 1:00 PM EST</p>
                    <Button className="w-full mt-2" size="sm" variant="outline">
                      Reserve Spot
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Hands-on Labs</CardTitle>
                <CardDescription>Practice in real environments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Alert>
                    <Target className="h-4 w-4" />
                    <AlertDescription>
                      Complete 3 labs this week to maintain your learning streak!
                    </AlertDescription>
                  </Alert>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm font-medium">Incident Response Simulation</span>
                      <Badge variant="secondary">New</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm font-medium">Malware Analysis Lab</span>
                      <Badge variant="outline">In Progress</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm font-medium">Network Security Assessment</span>
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    </div>
                  </div>
                  
                  <Button className="w-full">Start New Lab</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Learning Hours</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">127</div>
                <p className="text-sm text-muted-foreground">This month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Skills Mastered</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">23</div>
                <p className="text-sm text-muted-foreground">Total count</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Rank</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">#47</div>
                <p className="text-sm text-muted-foreground">Global leaderboard</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Streak</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">15</div>
                <p className="text-sm text-muted-foreground">Days active</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Progress Analytics</CardTitle>
              <CardDescription>Your learning journey over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Technical Skills</span>
                    <span className="text-sm">85%</span>
                  </div>
                  <Progress value={85} />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Practical Experience</span>
                    <span className="text-sm">72%</span>
                  </div>
                  <Progress value={72} />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Industry Knowledge</span>
                    <span className="text-sm">68%</span>
                  </div>
                  <Progress value={68} />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Certifications</span>
                    <span className="text-sm">45%</span>
                  </div>
                  <Progress value={45} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}