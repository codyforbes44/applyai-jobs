
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, Zap, Rocket } from "lucide-react";

export const IndustryStatsSection = () => {
  const industryStats = [
    {
      metric: "50,000+",
      mobileMetric: "50K+",
      label: "Active Job Seekers",
      mobileLabel: "Users",
      description: "Join thousands of professionals using AI to land jobs",
      icon: Users,
    },
    {
      metric: "95%",
      mobileMetric: "95%",
      label: "Interview Success Rate",
      mobileLabel: "Success",
      description: "Get interview requests within 7 days",
      icon: TrendingUp,
    },
    {
      metric: "48hr",
      mobileMetric: "48hr",
      label: "Average Match Time",
      mobileLabel: "Match Time",
      description: "From AI interview to employer connection",
      icon: Zap,
    },
    {
      metric: "3x",
      mobileMetric: "3x",
      label: "Faster Hiring",
      mobileLabel: "Faster",
      description: "Compared to traditional job applications",
      icon: Rocket,
    },
  ];

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-background to-accent/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">
            <TrendingUp className="h-3 w-3 mr-1" />
            Real-Time Platform Stats
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Join Thousands of Professionals{" "}
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
              Getting Hired Faster
            </span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Real results from our AI-powered hiring platform — see the impact
          </p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {industryStats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="text-3xl font-bold text-primary mb-2">{stat.metric}</div>
                  <div className="text-sm font-medium mb-2">{stat.label}</div>
                  <div className="text-xs text-muted-foreground">{stat.description}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
