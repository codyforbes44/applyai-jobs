import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Mic, BarChart3, Shield } from "lucide-react";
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

  return (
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
  );
};