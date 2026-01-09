import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useState } from "react";
import { 
  Mic, 
  Phone, 
  MessageCircle, 
  UserCheck, 
  Building2, 
  Shield,
  ArrowRight,
  PlayCircle,
  CheckCircle,
  MicOff
} from "lucide-react";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from "@/components/ui/responsive";

export default function PlatformGuide() {
  const [isConnecting, setIsConnecting] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState("");

  const startVoiceSearch = async () => {
    toast.info("Voice search is being updated. Please use the regular navigation for now.");
  };

  const endVoiceSearch = async () => {
    setCurrentTranscript("");
  };
  return (
    <ResponsiveContainer maxWidth="xl" padding="md" className="py-6 sm:py-8">
      <div className="text-center mb-6 sm:mb-8">
        <ResponsiveText 
          as="h1" 
          size={{ mobile: '2xl', tabletPortrait: '3xl' }} 
          weight="bold" 
          className="mb-4"
        >
          How Apply AI Works
        </ResponsiveText>
        <ResponsiveText 
          size={{ mobile: 'sm', tabletPortrait: 'base' }} 
          className="text-muted-foreground max-w-2xl mx-auto"
        >
          Learn how our AI-powered platform revolutionizes hiring 
          through voice interactions and intelligent matching across all industries
        </ResponsiveText>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 min-h-[44px]">
          <TabsTrigger value="overview" className="min-h-[44px]">Overview</TabsTrigger>
          <TabsTrigger value="job-seekers" className="min-h-[44px]">Job Seekers</TabsTrigger>
          <TabsTrigger value="employers" className="min-h-[44px]">Employers</TabsTrigger>
          <TabsTrigger value="voice-system" className="min-h-[44px]">Voice System</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <ResponsiveGrid cols={{ mobile: 1, tabletLandscape: 3 }} gap="md">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Mic className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Voice-First</CardTitle>
                    <CardDescription>Natural conversation</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Simply speak with our AI agents to build your profile, 
                  explore opportunities, or screen candidates naturally.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Multi-Industry Focus</CardTitle>
                    <CardDescription>Comprehensive expertise</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Built for opportunities across all industries with deep 
                  understanding of skills, certifications, and career paths.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <UserCheck className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Intelligent Matching</CardTitle>
                    <CardDescription>AI-powered insights</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Advanced algorithms match candidates with opportunities 
                  based on skills, potential, and career growth paths.
                </p>
              </CardContent>
            </Card>
          </ResponsiveGrid>

          <Card>
            <CardHeader>
              <CardTitle>The Apply AI Process</CardTitle>
              <CardDescription>How our platform works end-to-end</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveGrid cols={{ mobile: 2, tabletPortrait: 4 }} gap="sm">
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-primary font-semibold">1</span>
                  </div>
                  <h4 className="font-medium mb-2">Voice Interaction</h4>
                  <p className="text-sm text-muted-foreground">
                    Speak naturally with our AI agents
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-primary font-semibold">2</span>
                  </div>
                  <h4 className="font-medium mb-2">Data Processing</h4>
                  <p className="text-sm text-muted-foreground">
                    AI extracts and normalizes information
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-primary font-semibold">3</span>
                  </div>
                  <h4 className="font-medium mb-2">Intelligent Analysis</h4>
                  <p className="text-sm text-muted-foreground">
                    Skills analysis and gap identification
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-primary font-semibold">4</span>
                  </div>
                  <h4 className="font-medium mb-2">Smart Matching</h4>
                  <p className="text-sm text-muted-foreground">
                    Optimal candidate-opportunity pairing
                  </p>
                </div>
              </ResponsiveGrid>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="job-seekers" className="space-y-6">
          <ResponsiveGrid cols={{ mobile: 1, tabletPortrait: 2 }} gap="md">
            <Card>
              <CardHeader>
                <CardTitle>Getting Started</CardTitle>
                <CardDescription>Your journey begins here</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                    <div>
                      <p className="font-medium">Voice Profile Creation</p>
                      <p className="text-sm text-muted-foreground">
                        Speak with our AI to build your professional profile
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                    <div>
                      <p className="font-medium">Skills Assessment</p>
                      <p className="text-sm text-muted-foreground">
                        AI analyzes your professional expertise across industries
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                    <div>
                      <p className="font-medium">Career Path Mapping</p>
                      <p className="text-sm text-muted-foreground">
                        Discover growth opportunities and skill gaps
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Ongoing Benefits</CardTitle>
                <CardDescription>Continuous career support</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <ArrowRight className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium">Real-time Job Matching</p>
                      <p className="text-sm text-muted-foreground">
                        Get matched with relevant opportunities instantly
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <ArrowRight className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium">Skills Development</p>
                      <p className="text-sm text-muted-foreground">
                        Receive personalized learning recommendations
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <ArrowRight className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium">Market Intelligence</p>
                      <p className="text-sm text-muted-foreground">
                        Stay informed about salary trends and opportunities
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </ResponsiveGrid>

          <Card>
            <CardHeader>
              <CardTitle>Voice Search Feature</CardTitle>
              <CardDescription>Find opportunities by simply speaking</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm">
                  Use our voice search widget to instantly find job opportunities 
                  that match your skills and interests across all industries.
                </p>
                <div className="flex items-center gap-4">
                  <Button 
                    size="sm" 
                    onClick={startVoiceSearch}
                    disabled={true}
                    variant="outline"
                    className="opacity-50"
                  >
                    <PlayCircle className="h-4 w-4 mr-2" />
                    Voice Search (Coming Soon)
                  </Button>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">Available 24/7</Badge>
                    <Badge variant="secondary">Multi-language</Badge>
                  </div>
                </div>
                {currentTranscript && (
                  <div className="mt-4 p-3 bg-muted rounded-lg">
                    <p className="text-sm">
                      <strong>You said:</strong> {currentTranscript}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="employers" className="space-y-6">
          <ResponsiveGrid cols={{ mobile: 1, tabletPortrait: 2 }} gap="md">
            <Card>
              <CardHeader>
                <CardTitle>Critical Position Focus</CardTitle>
                <CardDescription>Evergreen cybersecurity roles</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Apply AI specializes in high-volume, critical cybersecurity positions 
                    that require continuous hiring and retention focus.
                  </p>
                  <div className="space-y-2">
                    <Badge variant="outline">SOC Analysts</Badge>
                    <Badge variant="outline">Security Engineers</Badge>
                    <Badge variant="outline">Penetration Testers</Badge>
                    <Badge variant="outline">Security Architects</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Subscription Model</CardTitle>
                <CardDescription>Insurance for critical positions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Annual subscription based on position criticality, not per-hire. 
                    Ensures continuous talent pipeline for your most important roles.
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm">Fixed annual cost</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm">Unlimited candidate screening</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm">Annual requirement reviews</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </ResponsiveGrid>

          <Card>
            <CardHeader>
              <CardTitle>AI-Powered Screening Process</CardTitle>
              <CardDescription>Efficient, bias-free candidate evaluation</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveGrid cols={{ mobile: 1, tabletLandscape: 3 }} gap="sm">
                <div>
                  <h4 className="font-medium mb-2">Voice Interviews</h4>
                  <p className="text-sm text-muted-foreground">
                    Candidates interact naturally with AI agents for initial screening
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Skills Analysis</h4>
                  <p className="text-sm text-muted-foreground">
                    AI identifies resident skills vs. training potential
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Human Review</h4>
                  <p className="text-sm text-muted-foreground">
                    Final hiring decisions always remain with your team
                  </p>
                </div>
              </ResponsiveGrid>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="voice-system" className="space-y-6">
          <ResponsiveGrid cols={{ mobile: 1, tabletPortrait: 2 }} gap="md">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Phone Integration
                </CardTitle>
                <CardDescription>Direct phone access to AI agents</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Call our AI agents directly from your mobile device for immediate assistance.
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm">24/7 availability</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm">No app required</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm">Automatic profile linking</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  Live Agent Transfer
                </CardTitle>
                <CardDescription>Seamless human handoff when needed</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    AI agents can transfer calls to human specialists for complex inquiries.
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-sm">Context preservation</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-sm">Warm handoff process</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-sm">Specialized expert routing</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </ResponsiveGrid>

          <Card>
            <CardHeader>
              <CardTitle>Conversation Intelligence</CardTitle>
              <CardDescription>How AI understands and processes your conversations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="font-medium mb-2">Real-time Processing</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Speech-to-text conversion</li>
                      <li>• Intent recognition</li>
                      <li>• Context understanding</li>
                      <li>• Skill extraction</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Profile Building</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Automatic data structuring</li>
                      <li>• Progressive enhancement</li>
                      <li>• Cross-session memory</li>
                      <li>• Preference learning</li>
                    </ul>
                  </div>
                </div>
                <div className="p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm">
                    <strong>Privacy Note:</strong> Voice data is processed in real-time and 
                    converted to structured information. Audio recordings are not stored permanently.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </ResponsiveContainer>
  );
}