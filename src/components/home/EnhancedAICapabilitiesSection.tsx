import { Mic, Brain, MessageCircle, BarChart, Play, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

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
      usageCount: "50K+ interviews",
      techStack: "OpenAI + ElevenLabs",
    },
    {
      icon: Brain,
      title: "Intelligent Screening",
      description: "AI evaluates skills, experience, and cultural fit",
      features: ["Skill matching", "Bias reduction", "Fair scoring"],
      benefit: "Objective evaluation",
      demoLink: "/ai-chat",
      usageCount: "100K+ screenings",
      techStack: "GPT-4 + Claude",
    },
    {
      icon: MessageCircle,
      title: "Dynamic Questioning",
      description: "Adaptive questions based on your responses",
      features: ["Contextual flow", "Depth analysis", "Follow-ups"],
      benefit: "Personalized experience",
      demoLink: "/interview-prep",
      usageCount: "75K+ sessions",
      techStack: "Anthropic Claude",
    },
    {
      icon: BarChart,
      title: "Real-Time Analytics",
      description: "Instant insights on your interview performance",
      features: ["Detailed feedback", "Improvement tips", "Score breakdown"],
      benefit: "Continuous improvement",
      demoLink: "/dashboard",
      usageCount: "200K+ reports",
      techStack: "Custom Analytics",
    },
  ];

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-accent/5 to-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-4">
            <Brain className="h-3 w-3 mr-1" />
            Powered by OpenAI, Anthropic & ElevenLabs
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Advanced{" "}
            <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
              AI Technology
            </span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Experience the most sophisticated AI interview platform, powered by cutting-edge language models
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {aiCapabilities.map((capability, index) => {
            const Icon = capability.icon;
            return (
              <Card 
                key={index} 
                className="group hover:shadow-2xl transition-all hover:-translate-y-2 cursor-pointer border-2 hover:border-primary/50"
                onClick={() => navigate(capability.demoLink)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-14 h-14 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Icon className="h-7 w-7 text-primary" />
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {capability.benefit}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {capability.title}
                  </CardTitle>
                </CardHeader>
                
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    {capability.description}
                  </p>

                  <div className="space-y-2 mb-4">
                    {capability.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center text-sm">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></div>
                        {feature}
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="text-xs text-muted-foreground">
                      <div className="font-medium text-foreground">{capability.usageCount}</div>
                      <div>{capability.techStack}</div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="group-hover:bg-primary/10"
                    >
                      <Play className="h-4 w-4 mr-1" />
                      Try Demo
                      <ExternalLink className="h-3 w-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
