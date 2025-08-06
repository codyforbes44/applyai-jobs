import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, Globe, Zap } from "lucide-react";

export const MobileIndustryStatsSection = () => {
  const stats = [
    {
      icon: TrendingUp,
      value: "87%",
      label: "Faster Hiring",
      description: "Reduce time-to-hire with instant screening"
    },
    {
      icon: Users,
      value: "94%",
      label: "Candidate Satisfaction",
      description: "Higher satisfaction vs traditional interviews"
    },
    {
      icon: Globe,
      value: "50+",
      label: "Countries",
      description: "Global reach with 24/7 availability"
    },
    {
      icon: Zap,
      value: "100%",
      label: "Bias-Free",
      description: "Consistent, objective evaluation process"
    }
  ];

  return (
    <section className="py-12 bg-gradient-to-br from-primary/5 via-accent/10 to-secondary/5">
      <div className="px-4">
        <div className="text-center mb-8 animate-fade-in">
          <Badge variant="outline" className="mb-4 px-4 py-2 text-sm border-primary/30 bg-primary/5">
            Trusted Globally
          </Badge>
          <h2 className="text-2xl font-bold mb-3 animate-fade-in-up">Transforming Hiring Worldwide</h2>
          <p className="text-base text-muted-foreground leading-relaxed animate-slide-in-left">
            Join thousands of companies revolutionizing their hiring process
          </p>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          {stats.map((stat, index) => (
            <Card 
              key={index} 
              className="border-0 bg-background/80 backdrop-blur-md text-center rounded-2xl hover:shadow-lg hover:scale-105 transition-all duration-300 animate-scale-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3 mx-auto">
                  <stat.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
                <div className="text-sm font-semibold mb-2">{stat.label}</div>
                <div className="text-xs text-muted-foreground leading-relaxed">{stat.description}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};