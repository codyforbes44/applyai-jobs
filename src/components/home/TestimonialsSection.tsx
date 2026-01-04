import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Clock, Mic, Target, Sparkles, Lock } from "lucide-react";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from "@/components/ui/responsive";

export const TestimonialsSection = () => {
  const valueProps = [
    {
      icon: Shield,
      title: "Multi-Layer Fraud Prevention",
      description: "6-step verification process including MFA, AI deepfake detection, and behavioral analysis to filter out fraudulent applicants.",
    },
    {
      icon: Clock,
      title: "24/7 AI Interviews",
      description: "Candidates can complete voice interviews anytime, removing scheduling bottlenecks and expanding your talent pool.",
    },
    {
      icon: Mic,
      title: "Natural Voice Conversations",
      description: "Powered by ElevenLabs' advanced AI, interviews feel natural and allow candidates to showcase their communication skills.",
    },
    {
      icon: Target,
      title: "Skills-Based Assessment",
      description: "AI evaluates actual competencies through conversation, going beyond resume claims to verify real experience.",
    },
    {
      icon: Sparkles,
      title: "Instant Feedback & Transcripts",
      description: "Candidates receive immediate insights while employers get detailed transcripts and analysis for faster decisions.",
    },
    {
      icon: Lock,
      title: "Enterprise Security",
      description: "SOC 2 compliant infrastructure with 256-bit encryption. Your candidate data is protected at every step.",
    },
  ];

  return (
    <section className="py-12 sm:py-16 md:py-24 bg-gradient-to-b from-accent/5 to-background">
      <ResponsiveContainer maxWidth="xl" padding="lg">
        <div className="text-center mb-8 sm:mb-12">
          <Badge variant="secondary" className="mb-3 sm:mb-4">
            <Sparkles className="h-3 w-3 mr-1" />
            Why Choose Apply AI
          </Badge>
          <ResponsiveText
            as="h2"
            size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
            weight="bold"
            align={{ mobile: 'center' }}
            className="mb-3 sm:mb-4"
          >
            Secure, Verified{" "}
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
              AI-Powered Interviews
            </span>
          </ResponsiveText>
          <ResponsiveText
            size={{ mobile: 'base', tabletPortrait: 'lg' }}
            align={{ mobile: 'center' }}
            className="text-muted-foreground max-w-2xl mx-auto"
          >
            A hiring platform built to protect both employers and candidates with transparency and trust
          </ResponsiveText>
        </div>

        <ResponsiveGrid
          cols={{ mobile: 1, tabletPortrait: 2, desktop: 3 }}
          gap="md"
          className="mb-8 sm:mb-12"
        >
          {valueProps.map((prop, index) => {
            const Icon = prop.icon;
            return (
              <Card key={index} className="hover:shadow-lg transition-all hover:-translate-y-1">
                <CardContent className="p-4 sm:p-6">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-3 sm:mb-4">
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-base sm:text-lg mb-2">{prop.title}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground">{prop.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </ResponsiveGrid>

        <div className="bg-primary/5 rounded-xl p-6 sm:p-8 border border-primary/20">
          <div className="text-center">
            <ResponsiveText
              as="h3"
              size={{ mobile: 'base', tabletPortrait: 'lg', desktop: 'xl' }}
              weight="semibold"
              className="mb-3 sm:mb-4"
            >
              Built on Industry-Leading Technology
            </ResponsiveText>
            <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-xs sm:text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 bg-primary rounded-full"></span>
                OpenAI GPT-4 Analysis
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 bg-primary rounded-full"></span>
                ElevenLabs Voice AI
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 bg-primary rounded-full"></span>
                Supabase Infrastructure
              </span>
            </div>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
