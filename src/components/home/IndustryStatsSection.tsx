import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Mic, Brain, Zap } from "lucide-react";

export const IndustryStatsSection = () => {
  const features = [
    {
      icon: Shield,
      label: "6-Layer Security",
      description: "Multi-step verification from registration to interview completion",
    },
    {
      icon: Mic,
      label: "Voice AI Interviews",
      description: "Natural conversations powered by ElevenLabs technology",
    },
    {
      icon: Brain,
      label: "Skills Assessment",
      description: "AI-powered evaluation of real experience and competencies",
    },
    {
      icon: Zap,
      label: "24/7 Availability",
      description: "Candidates interview on their schedule, any time of day",
    },
  ];

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-background to-accent/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">
            <Shield className="h-3 w-3 mr-1" />
            Platform Capabilities
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            A New Approach to{" "}
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
              Secure Hiring
            </span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Combining fraud prevention with AI-powered assessment to improve hiring quality
          </p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="text-sm font-medium mb-2">{feature.label}</div>
                  <div className="text-xs text-muted-foreground">{feature.description}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
