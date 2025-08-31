
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, Globe, Zap } from "lucide-react";

export const IndustryStatsSection = () => {
  const industryStats = [
    { 
      metric: "24/7", 
      mobileMetric: "24/7",
      label: "Interview Availability", 
      mobileLabel: "Available",
      description: "Practice interviews anytime, anywhere",
      icon: Globe 
    },
    { 
      metric: "AI-Powered", 
      mobileMetric: "AI",
      label: "Smart Matching", 
      mobileLabel: "Smart Matching",
      description: "Intelligent job recommendations based on your profile",
      icon: TrendingUp 
    },
    { 
      metric: "Instant", 
      mobileMetric: "Fast",
      label: "Feedback System", 
      mobileLabel: "Feedback",
      description: "Get immediate insights on your interview performance",
      icon: Zap 
    },
    { 
      metric: "Personalized", 
      mobileMetric: "Custom",
      label: "Experience", 
      mobileLabel: "Experience",
      description: "Tailored interview questions for your target role",
      icon: Users 
    }
  ];

  return (
    <section className="py-12 md:py-16 bg-gradient-to-br from-primary/5 via-accent/10 to-secondary/5 md:bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 md:mb-12 animate-fade-in md:animate-none">
          <Badge variant="outline" className="mb-4 px-4 py-2 text-sm border-primary/30 bg-primary/5 md:hidden">
            Key Features
          </Badge>
          <h2 className="text-2xl md:text-3xl font-bold mb-3 md:mb-4 animate-fade-in-up md:animate-none">
            <span className="md:hidden">Why Choose AI Apply</span>
            <span className="hidden md:inline">Features That Help You Succeed</span>
          </h2>
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed animate-slide-in-left md:animate-none">
            <span className="md:hidden">Modern tools to enhance your job search journey</span>
            <span className="hidden md:inline">Practical features designed to improve your interview skills and job matching</span>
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
                  <div className="text-lg md:text-2xl font-bold text-primary mb-2">{stat.mobileMetric}</div>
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
              <div className="text-2xl sm:text-3xl font-bold text-primary mb-2">{stat.metric}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
              <div className="text-xs text-muted-foreground mt-2">{stat.description}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
