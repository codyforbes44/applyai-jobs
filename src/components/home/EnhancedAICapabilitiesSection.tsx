import { Mic, Brain, MessageCircle, BarChart, Play, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from "@/components/ui/responsive";

export const EnhancedAICapabilitiesSection = () => {
  const navigate = useNavigate();

  const aiCapabilities = [
    {
      icon: Mic,
      title: "Voice AI Interviews",
      description: "Natural conversations with advanced speech recognition",
      features: ["Real-time responses", "Accent-friendly", "Practice mode"],
      benefit: "24/7 available",
      demoLink: "/interview",
      techStack: "OpenAI + ElevenLabs",
    },
    {
      icon: Brain,
      title: "Intelligent Screening",
      description: "AI evaluates skills, experience, and cultural fit",
      features: ["Skill matching", "Bias reduction", "Fair scoring"],
      benefit: "Objective evaluation",
      demoLink: "/jobs",
      techStack: "GPT-4 + Claude",
    },
    {
      icon: MessageCircle,
      title: "Dynamic Questioning",
      description: "Adaptive questions based on your responses",
      features: ["Contextual flow", "Depth analysis", "Follow-ups"],
      benefit: "Personalized experience",
      demoLink: "/interview-prep",
      techStack: "Anthropic Claude",
    },
    {
      icon: BarChart,
      title: "Real-Time Analytics",
      description: "Instant insights on your interview performance",
      features: ["Detailed feedback", "Improvement tips", "Score breakdown"],
      benefit: "Continuous improvement",
      demoLink: "/dashboard",
      techStack: "Custom Analytics",
    },
  ];

  return (
    <section className="py-12 sm:py-16 md:py-24 bg-gradient-to-b from-accent/5 to-background">
      <ResponsiveContainer maxWidth="xl" padding="md">
        <div className="text-center mb-8 sm:mb-12">
          <Badge variant="outline" className="mb-4">
            <Brain className="h-3 w-3 mr-1" />
            Powered by OpenAI, Anthropic & ElevenLabs
          </Badge>
          <ResponsiveText
            as="h2"
            size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
            weight="bold"
            align={{ mobile: 'center' }}
            className="mb-4"
          >
            Advanced{" "}
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
              AI Technology
            </span>
          </ResponsiveText>
          <ResponsiveText
            size={{ mobile: 'base', desktop: 'lg' }}
            align={{ mobile: 'center' }}
            className="text-muted-foreground max-w-2xl mx-auto"
          >
            Experience the most sophisticated AI interview platform, powered by cutting-edge language models
          </ResponsiveText>
        </div>

        <ResponsiveGrid cols={{ mobile: 1, tabletPortrait: 2 }} gap="md">
          {aiCapabilities.map((capability, index) => {
            const Icon = capability.icon;
            return (
              <Card 
                key={index} 
                className="group hover:shadow-2xl transition-all hover:-translate-y-1 sm:hover:-translate-y-2 cursor-pointer border-2 hover:border-primary/50 active:scale-[0.98]"
                onClick={() => navigate(capability.demoLink)}
              >
                <CardHeader className="p-4 sm:p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Icon className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {capability.benefit}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg sm:text-xl group-hover:text-primary transition-colors">
                    {capability.title}
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="p-4 sm:p-6 pt-0">
                  <p className="text-sm sm:text-base text-muted-foreground mb-4">
                    {capability.description}
                  </p>

                  <div className="space-y-2 mb-4">
                    {capability.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center text-xs sm:text-sm">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></div>
                        {feature}
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="text-xs text-muted-foreground">
                      <div>{capability.techStack}</div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="group-hover:bg-primary/10 min-h-[44px]"
                    >
                      <Play className="h-4 w-4 mr-1" />
                      <span className="hidden sm:inline">Try Demo</span>
                      <span className="sm:hidden">Demo</span>
                      <ExternalLink className="h-3 w-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </ResponsiveGrid>
      </ResponsiveContainer>
    </section>
  );
};
