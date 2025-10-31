import { Users, Briefcase, TrendingUp, Award } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export const SocialProofSection = () => {
  const stats = [
    {
      icon: Users,
      value: "10,000+",
      label: "Active Users",
      description: "Job seekers trust our platform"
    },
    {
      icon: Briefcase,
      value: "5,000+",
      label: "Interviews Conducted",
      description: "AI-powered conversations completed"
    },
    {
      icon: TrendingUp,
      value: "75%",
      label: "Faster Hiring",
      description: "Average time-to-hire reduction"
    },
    {
      icon: Award,
      value: "500+",
      label: "Partner Companies",
      description: "Leading employers trust us"
    }
  ];

  const partners = [
    { name: "OpenAI", description: "Advanced AI Models" },
    { name: "ElevenLabs", description: "Voice Technology" },
    { name: "Supabase", description: "Secure Infrastructure" }
  ];

  return (
    <section className="py-20 px-4 bg-gradient-to-b from-background via-accent/20 to-background">
      <div className="container mx-auto max-w-6xl">
        {/* Stats Grid */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            Trusted by Thousands of Job Seekers
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Join the growing community of professionals advancing their careers with AI-powered interviews
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          {stats.map((stat) => (
            <Card key={stat.label} className="border-border hover:shadow-lg transition-all">
              <CardContent className="pt-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                  {stat.value}
                </div>
                <div className="font-semibold text-foreground mb-1">
                  {stat.label}
                </div>
                <div className="text-sm text-muted-foreground">
                  {stat.description}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Technology Partners */}
        <div className="text-center">
          <h3 className="text-xl font-semibold mb-8 text-foreground">
            Powered by Industry-Leading Technology
          </h3>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12">
            {partners.map((partner) => (
              <div key={partner.name} className="text-center">
                <div className="text-2xl font-bold text-foreground mb-1">
                  {partner.name}
                </div>
                <div className="text-sm text-muted-foreground">
                  {partner.description}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="mt-16 bg-accent/30 border border-border rounded-lg p-8 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            Enterprise-grade security and compliance
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm font-medium text-foreground">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 bg-success rounded-full"></span>
              SOC 2 Monitoring
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 bg-success rounded-full"></span>
              GDPR Compliant
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 bg-success rounded-full"></span>
              256-bit Encryption
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 bg-success rounded-full"></span>
              24/7 Monitoring
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SocialProofSection;
