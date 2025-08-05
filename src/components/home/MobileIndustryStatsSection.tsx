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
    <section className="py-8 bg-gradient-to-r from-primary/5 to-secondary/5">
      <div className="px-4">
        <div className="text-center mb-6">
          <Badge variant="outline" className="mb-2 px-3 py-1 text-xs">
            Trusted Globally
          </Badge>
          <h2 className="text-xl font-bold mb-2">Transforming Hiring Worldwide</h2>
          <p className="text-sm text-muted-foreground">
            Join thousands of companies revolutionizing their hiring process
          </p>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat, index) => (
            <Card key={index} className="border-0 bg-background/60 backdrop-blur-sm text-center">
              <CardContent className="p-4">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mb-2 mx-auto">
                  <stat.icon className="h-4 w-4 text-primary" />
                </div>
                <div className="text-2xl font-bold text-primary mb-1">{stat.value}</div>
                <div className="text-xs font-medium mb-1">{stat.label}</div>
                <div className="text-xs text-muted-foreground leading-tight">{stat.description}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};