import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Building2, Mic, Clock, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

export const CTASection = () => {
  const navigate = useNavigate();

  const benefits = [
    {
      icon: Mic,
      text: "Voice-powered interviews"
    },
    {
      icon: Clock,
      text: "Available 24/7"
    },
    {
      icon: Shield,
      text: "Bias-free evaluation"
    }
  ];

  return (
    <section className="py-12 md:py-16 bg-gradient-to-br from-primary/10 via-accent/10 to-secondary/10 md:bg-gradient-to-r md:from-primary/10 md:to-secondary/10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Mobile CTA */}
        <div className="md:hidden">
          <Card className="border-0 bg-background/90 backdrop-blur-md shadow-xl rounded-3xl animate-scale-in">
            <CardContent className="p-8 text-center">
              <Badge variant="outline" className="mb-6 px-4 py-2 text-sm border-primary/30 bg-primary/5">
                Ready to Start?
              </Badge>
              
              <h2 className="text-2xl font-bold mb-4 leading-tight animate-fade-in-up">
                Experience the Future of Interviews Today
              </h2>
              
              <p className="text-base text-muted-foreground mb-6 leading-relaxed animate-slide-in-left">
                Join candidates already using AI to land their dream jobs
              </p>

              <div className="flex flex-wrap justify-center gap-3 mb-8">
                {benefits.map((benefit, index) => (
                  <div 
                    key={index} 
                    className="flex items-center gap-2 bg-accent/30 backdrop-blur-sm rounded-full px-4 py-2 border border-accent/50 hover:bg-accent/40 transition-colors"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center">
                      <benefit.icon className="h-3 w-3 text-primary" />
                    </div>
                    <span className="text-sm font-medium">{benefit.text}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <Button 
                  onClick={() => navigate("/jobs")}
                  size="lg" 
                  className="w-full h-14 text-lg font-medium bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary transform hover:scale-105 transition-all duration-300 shadow-lg rounded-xl"
                >
                  Start Your AI Interview Journey
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
                
                <p className="text-sm text-muted-foreground">
                  No registration required • Start interviewing immediately
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Desktop CTA */}
        <div className="hidden md:block text-center">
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
              <Link to="/employer_partnerships">
                For Employers
                <Building2 className="h-5 w-5 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};