import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Zap, TrendingUp, Building2 } from "lucide-react";

export default function EmployerBenefitsSection() {
  const benefits = [
    {
      icon: Users,
      title: "Access Top Talent",
      description: "Connect with pre-screened candidates who have already been evaluated by our AI system.",
      highlight: "95% match accuracy"
    },
    {
      icon: Zap,
      title: "AI-Powered Screening",
      description: "Save time with automated initial screenings that identify the best candidates instantly.",
      highlight: "70% faster hiring"
    },
    {
      icon: TrendingUp,
      title: "Enhanced Visibility",
      description: "Your job listings get featured to candidates who are actively seeking opportunities.",
      highlight: "3x more applications"
    },
    {
      icon: Building2,
      title: "Brand Partnership",
      description: "Join our community of forward-thinking employers leading the future of recruitment.",
      highlight: "Premium branding"
    }
  ];

  return (
    <section className="py-20 bg-secondary/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Why Partner with AI Apply?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Transform your recruitment process with cutting-edge AI technology and access to 
            a curated talent pool.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <Card key={index} className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 border-primary/10">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="p-3 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {benefit.highlight}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{benefit.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-muted-foreground">
                    {benefit.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}