import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Mic, BarChart3, Shield, MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";

export const InterviewProcessSection = () => {
  const interviewFeatures = [
    "AI-powered voice conversations",
    "Automatic transcript generation", 
    "Real-time sentiment analysis",
    "Bias-free evaluation scoring",
    "Instant performance feedback",
    "Multi-language support"
  ];

  const processSteps = [
    {
      icon: MessageSquare,
      title: "Choose Position",
      description: "Browse AI-powered job opportunities",
      step: "1"
    },
    {
      icon: Mic,
      title: "Start Interview",
      description: "Begin instant voice conversation with AI",
      step: "2"
    },
    {
      icon: BarChart3,
      title: "Get Feedback",
      description: "Receive real-time analysis and scoring",
      step: "3"
    },
    {
      icon: CheckCircle,
      title: "Connect",
      description: "Get matched with interested employers",
      step: "4"
    }
  ];

  return (
    <section className="py-12 md:py-16 bg-gradient-to-br from-background to-muted/20 md:bg-accent/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Mobile Process Steps */}
        <div className="md:hidden mb-8">
          <div className="text-center mb-8 animate-fade-in">
            <Badge variant="outline" className="mb-4 px-4 py-2 text-sm border-primary/30 bg-primary/5">
              Simple Process
            </Badge>
            <h2 className="text-2xl font-bold mb-3 animate-fade-in-up">How It Works</h2>
            <p className="text-base text-muted-foreground leading-relaxed animate-slide-in-left">
              From application to hire in minutes, not weeks
            </p>
          </div>
          
          <div className="space-y-4">
            {processSteps.map((step, index) => (
              <Card 
                key={index} 
                className="border-0 bg-background/80 backdrop-blur-sm hover:bg-background/95 hover:shadow-lg hover:scale-105 transition-all duration-300 rounded-2xl animate-slide-in-left"
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary-hover rounded-full flex items-center justify-center shadow-lg">
                        <span className="text-base font-bold text-primary-foreground">{step.step}</span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <step.icon className="h-5 w-5 text-primary flex-shrink-0" />
                        <h3 className="font-semibold text-base">{step.title}</h3>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Desktop Layout */}
        <div className="hidden md:grid lg:grid-cols-2 gap-12 items-center">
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
  );
};