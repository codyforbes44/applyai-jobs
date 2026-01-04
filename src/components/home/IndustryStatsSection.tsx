import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Mic, Brain, Zap } from "lucide-react";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from "@/components/ui/responsive";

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
    <section className="py-12 sm:py-16 md:py-24 bg-gradient-to-b from-background to-accent/5">
      <ResponsiveContainer maxWidth="xl" padding="md">
        <div className="text-center mb-8 sm:mb-12">
          <Badge variant="secondary" className="mb-4">
            <Shield className="h-3 w-3 mr-1" />
            Platform Capabilities
          </Badge>
          <ResponsiveText
            as="h2"
            size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
            weight="bold"
            align={{ mobile: 'center' }}
            className="mb-4"
          >
            A New Approach to{" "}
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
              Secure Hiring
            </span>
          </ResponsiveText>
          <ResponsiveText
            size={{ mobile: 'base', desktop: 'lg' }}
            align={{ mobile: 'center' }}
            className="text-muted-foreground max-w-2xl mx-auto"
          >
            Combining fraud prevention with AI-powered assessment to improve hiring quality
          </ResponsiveText>
        </div>
        
        <ResponsiveGrid cols={{ mobile: 2, tabletLandscape: 4 }} gap="md">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow active:scale-[0.98]">
                <CardContent className="p-4 sm:p-6">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <div className="text-xs sm:text-sm font-medium mb-1 sm:mb-2">{feature.label}</div>
                  <div className="text-[10px] sm:text-xs text-muted-foreground">{feature.description}</div>
                </CardContent>
              </Card>
            );
          })}
        </ResponsiveGrid>
      </ResponsiveContainer>
    </section>
  );
};
