import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useConversation } from "@11labs/react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  Search, 
  MapPin, 
  BrainCircuit, 
  Zap, 
  Clock, 
  Users, 
  ArrowRight, 
  TrendingUp, 
  Building2, 
  Briefcase,
  Mic,
  MessageSquare,
  BarChart3,
  Shield,
  Target,
  Sparkles,
  Play,
  CheckCircle,
  PhoneOff,
  Volume2
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";

interface AICapability {
  icon: any;
  title: string;
  description: string;
  feature: string;
  benefit: string;
}

const Index = () => {
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");
  const [activeDemo, setActiveDemo] = useState<string | null>(null);
  const [demoJobData, setDemoJobData] = useState<any>(null);
  const [demoMessages, setDemoMessages] = useState<any[]>([]);
  const navigate = useNavigate();
  const { toast } = useToast();

  const conversation = useConversation({
    onConnect: () => {
      console.log('Connected to ElevenLabs Demo');
      toast({
        title: "Demo Started",
        description: "You're now connected to our AI interviewer. Try asking about the Product Manager role!",
      });
    },
    onDisconnect: () => {
      console.log('Disconnected from ElevenLabs Demo');
      setActiveDemo(null);
      setDemoMessages([]);
    },
    onMessage: (message) => {
      console.log('Demo message received:', message);
      if (message.source === 'ai' && message.message) {
        setDemoMessages(prev => [...prev, {
          type: 'assistant',
          content: message.message,
          timestamp: Date.now()
        }]);
      } else if (message.source === 'user' && message.message) {
        setDemoMessages(prev => [...prev, {
          type: 'user',
          content: message.message,
          timestamp: Date.now()
        }]);
      }
    },
    onError: (error) => {
      console.error('Demo conversation error:', error);
      toast({
        title: "Demo Error",
        description: "Connection error occurred. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleSearch = () => {
    navigate("/jobs");
  };

  // Load Product Manager job for demo
  useEffect(() => {
    const loadDemoJob = async () => {
      try {
        const { data, error } = await supabase
          .from('jobs')
          .select('*')
          .eq('title', 'Product Manager')
          .eq('status', 'active')
          .limit(1)
          .maybeSingle();
        
        if (error) {
          console.error('Error loading demo job:', error);
          return;
        }
        
        setDemoJobData(data);
      } catch (error) {
        console.error('Error loading demo job:', error);
      }
    };

    loadDemoJob();
  }, []);

  const startDemo = async () => {
    if (!demoJobData) {
      toast({
        title: "Demo Not Available",
        description: "Product Manager job data not found. Please try again later.",
        variant: "destructive"
      });
      return;
    }

    try {
      // Request microphone permission with enhanced error handling
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (micError) {
        console.error('Microphone access denied:', micError);
        toast({
          title: "Microphone Access Required",
          description: "Please allow microphone access to start the demo. Check your browser settings and try again.",
          variant: "destructive"
        });
        return;
      }
      
      // Get signed URL for demo with enhanced error handling
      let urlData;
      try {
        const { data, error: urlError } = await supabase.functions.invoke('elevenlabs-interview', {
          body: { 
            jobId: demoJobData.id,
            isDemo: true 
          }
        });

        if (urlError) {
          throw new Error(urlError.message || 'Failed to get demo interview URL');
        }

        if (!data?.signed_url) {
          throw new Error('No signed URL received from server');
        }

        urlData = data;
      } catch (apiError) {
        console.error('API call failed:', apiError);
        toast({
          title: "Demo Service Error",
          description: "Our demo service is temporarily unavailable. Please try again in a few moments.",
          variant: "destructive"
        });
        return;
      }

      console.log('Starting demo with job context:', urlData.job_context);
      
      // Create demo prompt with Product Manager job details
      const demoPrompt = `You are conducting a DEMO of our AI interviewing system for the Product Manager position at ${demoJobData.company}.

Job Details:
${urlData.job_context}

This is a DEMONSTRATION, so:
1. Keep responses concise and engaging (30-45 seconds max)
2. Highlight key features of our AI interview system
3. Ask 1-2 sample questions about product management experience
4. Explain how our AI provides fair, unbiased evaluation
5. Mention that this demo shows just a glimpse of our full interview process

Start by welcoming them to the demo and briefly explaining what they'll experience.`;

      // Start conversation with enhanced error handling
      try {
        const conversationId = await conversation.startSession({
          agentId: "agent_3001k1v7zbqdf80txwzf51e209rm",
          overrides: {
            agent: {
              prompt: {
                prompt: demoPrompt
              },
              firstMessage: `Welcome to our AI Interview Demo! I'm here to give you a quick preview of how our AI conducts interviews for the ${demoJobData.title} position at ${demoJobData.company}. 

This demo will show you our conversational AI in action - you can ask me about the role, and I'll ask you a sample question to demonstrate our interview process. Ready to experience the future of hiring?`
            }
          }
        });
        
        setActiveDemo(conversationId);
      } catch (sessionError) {
        console.error('Session start failed:', sessionError);
        toast({
          title: "Connection Failed",
          description: "Could not connect to our AI interviewer. Please check your internet connection and try again.",
          variant: "destructive"
        });
      }
      
    } catch (error) {
      console.error('Unexpected error during demo start:', error);
      toast({
        title: "Demo Error", 
        description: "An unexpected error occurred. Please refresh the page and try again.",
        variant: "destructive"
      });
    }
  };

  const endDemo = async () => {
    await conversation.endSession();
    setActiveDemo(null);
    setDemoMessages([]);
  };

  const aiCapabilities: AICapability[] = [
    {
      icon: Mic,
      title: "Voice AI Interviews",
      description: "Natural conversation with advanced voice AI powered by ElevenLabs",
      feature: "Real-time voice analysis",
      benefit: "More natural interview experience"
    },
    {
      icon: BrainCircuit,
      title: "Intelligent Screening",
      description: "GPT-4 powered resume analysis and candidate evaluation",
      feature: "Advanced pattern recognition",
      benefit: "Faster, more accurate matching"
    },
    {
      icon: MessageSquare,
      title: "Dynamic Questioning",
      description: "AI generates personalized questions based on job requirements",
      feature: "Adaptive questioning flow",
      benefit: "Role-specific assessments"
    },
    {
      icon: BarChart3,
      title: "Real-time Analytics",
      description: "Instant performance insights and bias-free scoring",
      feature: "Multi-dimensional analysis",
      benefit: "Fair, objective evaluation"
    }
  ];

  const industryStats = [
    { metric: "95%", label: "Hiring Speed Improvement", icon: TrendingUp },
    { metric: "87%", label: "Bias Reduction", icon: Shield },
    { metric: "24/7", label: "Interview Availability", icon: Clock },
    { metric: "48hrs", label: "Response Time", icon: Target }
  ];

  const interviewFeatures = [
    "AI-powered voice conversations",
    "Automatic transcript generation", 
    "Real-time sentiment analysis",
    "Bias-free evaluation scoring",
    "Instant performance feedback",
    "Multi-language support"
  ];

  return (
    <Layout>
      <div className="min-h-screen">
        {/* Enhanced Hero Section */}
        <section className="relative bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-16 md:py-24 overflow-hidden">
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-6 px-4 py-2 text-sm font-medium">
                <Sparkles className="h-4 w-4 mr-2" />
                Powered by Advanced AI Technology
              </Badge>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
                The Future of Hiring is
                <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent block">
                  AI-Powered Interviews
                </span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
                Experience instant AI interviews with voice technology, real-time analysis, and bias-free evaluation. 
                Skip traditional applications and connect directly with opportunities.
              </p>
              
              {/* Enhanced Interactive Demo Preview */}
              <div className="max-w-2xl mx-auto mb-8">
                <Card className={`transition-all duration-300 ${activeDemo ? 'bg-primary/10 border-primary/40' : 'bg-background/50 backdrop-blur border-primary/20'}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${conversation.status === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                        <span className="text-sm font-medium">
                          {activeDemo ? 'Live AI Interview Demo' : 'AI Interview Demo'}
                        </span>
                      </div>
                      <Button 
                        variant={activeDemo ? "destructive" : "outline"}
                        size="sm"
                        onClick={activeDemo ? endDemo : startDemo}
                        disabled={!demoJobData && !activeDemo}
                      >
                        {activeDemo ? (
                          <>
                            <PhoneOff className="h-4 w-4 mr-2" />
                            End Demo
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4 mr-2" />
                            Start Demo
                          </>
                        )}
                      </Button>
                    </div>
                    
                    {!activeDemo ? (
                      <div className="text-left space-y-2">
                        <p className="text-sm text-muted-foreground">
                          <strong>Demo Preview:</strong> "Hello! I'm excited to learn about your experience with product management. Can you tell me about your background and what interests you about this Product Manager position?"
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                          Click "Start Demo" to experience our AI interviewer live!
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-center p-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg">
                          {conversation.status === 'connected' && conversation.isSpeaking && (
                            <div className="flex items-center gap-3">
                              <Volume2 className="h-5 w-5 text-primary animate-pulse" />
                              <span className="text-sm font-medium">AI Speaking...</span>
                            </div>
                          )}
                          {conversation.status === 'connected' && !conversation.isSpeaking && (
                            <div className="flex items-center gap-3">
                              <Mic className="h-5 w-5 text-red-500 animate-pulse" />
                              <span className="text-sm font-medium">Listening for your response...</span>
                            </div>
                          )}
                          {conversation.status !== 'connected' && (
                            <div className="flex items-center gap-3">
                              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                              <span className="text-sm text-muted-foreground">Connecting to AI interviewer...</span>
                            </div>
                          )}
                        </div>
                        
                        {demoMessages.length > 0 && (
                          <div className="max-h-32 overflow-y-auto space-y-2">
                            {demoMessages.slice(-3).map((message, index) => (
                              <div key={index} className={`text-xs p-2 rounded ${message.type === 'user' ? 'bg-primary/10 ml-4' : 'bg-accent/50 mr-4'}`}>
                                <span className="font-medium">{message.type === 'user' ? 'You:' : 'AI:'}</span> {message.content}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Enhanced Search Bar */}
            <div className="max-w-4xl mx-auto">
              <Card className="shadow-2xl border-0 bg-background/95 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        placeholder="Job title, keywords, or company"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        className="pl-10 h-14 text-base border-border/50 focus:border-primary"
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      />
                    </div>
                    <div className="flex-1 relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        placeholder="City, state, or remote"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="pl-10 h-14 text-base border-border/50 focus:border-primary"
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      />
                    </div>
                    <Button 
                      onClick={handleSearch}
                      size="lg" 
                      className="h-14 px-8 text-base font-medium bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
                    >
                      Start AI Interview
                      <ArrowRight className="h-5 w-5 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* AI Capabilities Section */}
        <section className="py-16 bg-accent/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Advanced AI Capabilities</h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Powered by cutting-edge AI technology for superior interview experiences
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {aiCapabilities.map((capability, index) => (
                <Card key={index} className="group hover:shadow-lg transition-all duration-300 border-0 bg-background/80">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center">
                      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                        <capability.icon className="h-8 w-8 text-primary" />
                      </div>
                      <h3 className="font-semibold text-lg mb-2">{capability.title}</h3>
                      <p className="text-sm text-muted-foreground mb-3">{capability.description}</p>
                      <Badge variant="secondary" className="text-xs">{capability.feature}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Industry Impact Stats */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Transforming Hiring Across Industries</h2>
              <p className="text-lg text-muted-foreground">Real results from companies using AI-powered interviews</p>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {industryStats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <stat.icon className="h-8 w-8 text-primary" />
                  </div>
                  <div className="text-3xl sm:text-4xl font-bold text-primary mb-2">{stat.metric}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interview Process Showcase */}
        <section className="py-16 bg-accent/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold mb-6">Next-Generation Interview Experience</h2>
                <p className="text-lg text-muted-foreground mb-6">
                  Our AI interview system combines voice technology, natural language processing, 
                  and machine learning to create the most advanced hiring experience available.
                </p>
                
                <div className="space-y-3">
                  {interviewFeatures.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
                
                <Button asChild size="lg" className="mt-8">
                  <Link to="/jobs">Experience AI Interviews</Link>
                </Button>
              </div>
              
              <div className="space-y-4">
                <Card className="bg-gradient-to-r from-primary/5 to-secondary/5">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Mic className="h-5 w-5" />
                      <span>Voice AI Technology</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Natural conversation flow with advanced speech recognition and synthesis
                    </p>
                  </CardContent>
                </Card>
                
                <Card className="bg-gradient-to-r from-secondary/5 to-accent/5">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <BarChart3 className="h-5 w-5" />
                      <span>Real-time Analysis</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Instant evaluation with detailed performance metrics and feedback
                    </p>
                  </CardContent>
                </Card>
                
                <Card className="bg-gradient-to-r from-accent/5 to-primary/5">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Shield className="h-5 w-5" />
                      <span>Bias-Free Evaluation</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Objective assessment based on skills and qualifications only
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-16 bg-gradient-to-r from-primary/10 to-secondary/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">Ready for the Future of Hiring?</h2>
            <p className="text-xl text-muted-foreground mb-8">
              Join thousands of candidates and companies revolutionizing recruitment with AI technology
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="px-8 py-4 text-lg">
                <Link to="/jobs">
                  Start AI Interview Now
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="px-8 py-4 text-lg">
                <Link to="/admin">
                  For Employers
                  <Building2 className="h-5 w-5 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Index;
