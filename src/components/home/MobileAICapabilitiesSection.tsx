import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, BrainCircuit, MessageSquare, BarChart3 } from "lucide-react";

interface AICapability {
  icon: any;
  title: string;
  description: string;
  feature: string;
}

export const MobileAICapabilitiesSection = () => {
  const aiCapabilities: AICapability[] = [
    {
      icon: Mic,
      title: "Voice AI",
      description: "Natural conversation with advanced voice technology",
      feature: "Real-time analysis"
    },
    {
      icon: BrainCircuit,
      title: "Smart Screening",
      description: "AI-powered resume analysis and evaluation",
      feature: "Instant matching"
    },
    {
      icon: MessageSquare,
      title: "Dynamic Questions",
      description: "Personalized questions for each role",
      feature: "Adaptive flow"
    },
    {
      icon: BarChart3,
      title: "Fair Scoring",
      description: "Bias-free evaluation and insights",
      feature: "Objective results"
    }
  ];

  return (
    <section className="py-12 bg-gradient-to-br from-accent/20 via-muted/10 to-primary/5">
      <div className="px-4">
        <div className="text-center mb-8 animate-fade-in">
          <h2 className="text-2xl font-bold mb-3 animate-fade-in-up">Powered by Advanced AI</h2>
          <p className="text-base text-muted-foreground leading-relaxed animate-slide-in-left">
            Next-generation interview technology
          </p>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          {aiCapabilities.map((capability, index) => (
            <Card 
              key={index} 
              className="border-0 bg-background/90 backdrop-blur-md hover:bg-background hover:shadow-lg hover:scale-105 transition-all duration-300 rounded-2xl animate-scale-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3 mx-auto">
                    <capability.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-sm mb-2">{capability.title}</h3>
                  <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{capability.description}</p>
                  <Badge variant="secondary" className="text-xs py-1 px-3 bg-primary/10 text-primary border-primary/20">{capability.feature}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};