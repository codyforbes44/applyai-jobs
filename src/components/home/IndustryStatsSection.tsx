import { TrendingUp, Shield, Clock, Target } from "lucide-react";

export const IndustryStatsSection = () => {
  const industryStats = [
    { metric: "95%", label: "Hiring Speed Improvement", icon: TrendingUp },
    { metric: "87%", label: "Bias Reduction", icon: Shield },
    { metric: "24/7", label: "Interview Availability", icon: Clock },
    { metric: "48hrs", label: "Response Time", icon: Target }
  ];

  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Transforming Hiring Across Industries</h2>
          <p className="text-lg text-muted-foreground">Real results from companies using AI-powered interviews</p>
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {industryStats.map((stat, index) => (
            <div key={index} className="text-center">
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