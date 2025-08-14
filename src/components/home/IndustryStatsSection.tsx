import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, Globe, Zap } from "lucide-react";

export const IndustryStatsSection = () => {
  const industryStats = [
    { 
      metric: "95%", 
      mobileMetric: "87%",
      label: "Hiring Speed Improvement", 
      mobileLabel: "Faster Hiring",
      description: "Reduce time-to-hire with instant screening",
      icon: TrendingUp 
    },
    { 
      metric: "87%", 
      mobileMetric: "94%",
      label: "Bias Reduction", 
      mobileLabel: "Candidate Satisfaction",
      description: "Higher satisfaction vs traditional interviews",
      icon: Users 
    },
    { 
      metric: "24/7", 
      mobileMetric: "50+",
      label: "Interview Availability", 
      mobileLabel: "Countries",
      description: "Global reach with 24/7 availability",
      icon: Globe 
    },
    { 
      metric: "48hrs", 
      mobileMetric: "100%",
      label: "Response Time", 
      mobileLabel: "Bias-Free",
      description: "Consistent, objective evaluation process",
      icon: Zap 
    }
  ];

  return (
    <section className="py-12 md:py-16 bg-gradient-to-br from-primary/5 via-accent/10 to-secondary/5 md:bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 md:mb-12 animate-fade-in md:animate-none">
          <Badge variant="outline" className="mb-4 px-4 py-2 text-sm border-primary/30 bg-primary/5 md:hidden">
            Trusted Globally
          </Badge>
          <h2 className="text-2xl md:text-3xl font-bold mb-3 md:mb-4 animate-fade-in-up md:animate-none">
            <span className="md:hidden">Transforming Hiring Worldwide</span>
            <span className="hidden md:inline">Transforming Hiring Across Industries</span>
          </h2>
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed animate-slide-in-left md:animate-none">
            <span className="md:hidden">Join thousands of companies revolutionizing their hiring process</span>
            <span className="hidden md:inline">Real results from companies using AI-powered interviews</span>
          </p>
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
          {industryStats.map((stat, index) => (
            <div key={index} className="md:hidden">
              <Card 
                className="border-0 bg-background/80 backdrop-blur-md text-center rounded-2xl hover:shadow-lg hover:scale-105 transition-all duration-300 animate-scale-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardContent className="p-4 md:p-6">
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3 mx-auto">
                    <stat.icon className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                  </div>
                  <div className="text-2xl md:text-3xl font-bold text-primary mb-2">{stat.mobileMetric}</div>
                  <div className="text-sm font-semibold mb-2">{stat.mobileLabel}</div>
                  <div className="text-xs text-muted-foreground leading-relaxed">{stat.description}</div>
                </CardContent>
              </Card>
            </div>
          ))}
          {industryStats.map((stat, index) => (
            <div key={index} className="hidden md:block text-center">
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
  );
};