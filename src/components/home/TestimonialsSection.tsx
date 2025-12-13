import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Clock, Mic, Target, Sparkles, Lock } from "lucide-react";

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
    <section className="py-16 md:py-24 bg-gradient-to-b from-accent/5 to-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">
            <Sparkles className="h-3 w-3 mr-1" />
            Why Choose Apply AI
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Secure, Verified{" "}
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
              AI-Powered Interviews
            </span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A hiring platform built to protect both employers and candidates with transparency and trust
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {valueProps.map((prop, index) => {
            const Icon = prop.icon;
            return (
              <Card key={index} className="hover:shadow-lg transition-all hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{prop.title}</h3>
                  <p className="text-sm text-muted-foreground">{prop.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="bg-primary/5 rounded-xl p-8 border border-primary/20">
          <div className="text-center">
            <h3 className="text-xl font-semibold mb-4">Built on Industry-Leading Technology</h3>
            <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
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
      </div>
    </section>
  );
};
