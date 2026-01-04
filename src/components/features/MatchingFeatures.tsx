import { Card, CardContent } from "@/components/ui/card";
import { Target, Zap, TrendingUp, Search, Filter, Star } from "lucide-react";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from "@/components/ui/responsive";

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
    <section className="py-12 sm:py-16 lg:py-20 bg-background">
      <ResponsiveContainer maxWidth="xl" padding="md">
        <div className="text-center mb-10 sm:mb-12 lg:mb-16 animate-fade-in">
          <ResponsiveText
            as="h2"
            size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
            className="font-bold text-foreground mb-3 sm:mb-4"
          >
            Intelligent Job Matching
          </ResponsiveText>
          <ResponsiveText
            size={{ mobile: 'base', desktop: 'lg' }}
            className="text-muted-foreground max-w-2xl mx-auto"
          >
            Advanced algorithms that understand what you're looking for and what you bring to the table
          </ResponsiveText>
        </div>

        {/* Main Features */}
        <ResponsiveGrid
          cols={{ mobile: 1, tabletLandscape: 3 }}
          gap="lg"
          className="mb-8 sm:mb-12"
        >
          {mainFeatures.map((feature, idx) => (
            <Card 
              key={idx}
              className="group hover:shadow-xl transition-all duration-300 hover:scale-105 animate-fade-in border-primary/10 hover:border-primary/30"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <CardContent className="p-5 sm:p-6 lg:p-8">
                <div className="mb-4 sm:mb-6">
                  <div className="p-3 sm:p-4 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 inline-block group-hover:from-primary/20 group-hover:to-primary/10 transition-all">
                    <feature.icon className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                </div>
                
                <h3 className="text-xl sm:text-2xl font-semibold text-foreground mb-2 sm:mb-3">
                  {feature.title}
                </h3>
                
                <p className="text-sm sm:text-base text-muted-foreground mb-4 sm:mb-6">
                  {feature.description}
                </p>
                
                <div className="space-y-1.5 sm:space-y-2">
                  {feature.metrics.map((metric, metricIdx) => (
                    <div key={metricIdx} className="flex items-center gap-2 text-xs sm:text-sm">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                      <span className="text-muted-foreground">{metric}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </ResponsiveGrid>

        {/* Sub Features */}
        <ResponsiveGrid
          cols={{ mobile: 1, tabletPortrait: 3 }}
          gap="md"
        >
          {subFeatures.map((feature, idx) => (
            <Card 
              key={idx}
              className="hover:shadow-lg transition-all duration-300 hover:scale-105 border-primary/10 hover:border-primary/30"
            >
              <CardContent className="p-4 sm:p-6 flex items-start gap-3 sm:gap-4">
                <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0">
                  <feature.icon className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground text-sm sm:text-base mb-0.5 sm:mb-1">{feature.title}</h4>
                  <p className="text-xs sm:text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </ResponsiveGrid>
      </ResponsiveContainer>
    </section>
  );
}
