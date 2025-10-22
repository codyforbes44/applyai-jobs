import { Card, CardContent } from "@/components/ui/card";
import { Target, Zap, TrendingUp, Search, Filter, Star } from "lucide-react";

export default function MatchingFeatures() {
  const mainFeatures = [
    {
      icon: Target,
      title: "95%+ Match Accuracy",
      description: "Our AI analyzes over 200 data points to ensure perfect job-candidate alignment",
      metrics: ["Skills match", "Experience fit", "Culture alignment", "Salary expectations"]
    },
    {
      icon: Zap,
      title: "Instant Recommendations",
      description: "Get personalized job recommendations the moment you complete your profile",
      metrics: ["Real-time updates", "Smart notifications", "Priority alerts", "Saved searches"]
    },
    {
      icon: TrendingUp,
      title: "Career Growth Insights",
      description: "Understand your career trajectory and get suggestions for skill development",
      metrics: ["Skill gap analysis", "Market trends", "Salary insights", "Growth paths"]
    }
  ];

  const subFeatures = [
    { icon: Search, title: "Smart Filters", description: "Advanced filtering by skills, location, salary, and more" },
    { icon: Filter, title: "Preference Learning", description: "AI learns from your actions to improve recommendations" },
    { icon: Star, title: "Mutual Matching", description: "See which companies are interested in your profile" }
  ];

  return (
    <section className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Intelligent Job Matching
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Advanced algorithms that understand what you're looking for and what you bring to the table
          </p>
        </div>

        {/* Main Features */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {mainFeatures.map((feature, idx) => (
            <Card 
              key={idx}
              className="group hover:shadow-xl transition-all duration-300 hover:scale-105 animate-fade-in border-primary/10 hover:border-primary/30"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <CardContent className="p-8">
                <div className="mb-6">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 inline-block group-hover:from-primary/20 group-hover:to-primary/10 transition-all">
                    <feature.icon className="h-8 w-8 text-primary" />
                  </div>
                </div>
                
                <h3 className="text-2xl font-semibold text-foreground mb-3">
                  {feature.title}
                </h3>
                
                <p className="text-muted-foreground mb-6">
                  {feature.description}
                </p>
                
                <div className="space-y-2">
                  {feature.metrics.map((metric, metricIdx) => (
                    <div key={metricIdx} className="flex items-center gap-2 text-sm">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      <span className="text-muted-foreground">{metric}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Sub Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {subFeatures.map((feature, idx) => (
            <Card 
              key={idx}
              className="hover:shadow-lg transition-all duration-300 hover:scale-105 border-primary/10 hover:border-primary/30"
            >
              <CardContent className="p-6 flex items-start gap-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">{feature.title}</h4>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
