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
    <section className="py-8 bg-accent/20">
      <div className="px-4">
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold mb-2">Powered by Advanced AI</h2>
          <p className="text-sm text-muted-foreground">
            Next-generation interview technology
          </p>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          {aiCapabilities.map((capability, index) => (
            <Card key={index} className="border-0 bg-background/80 hover:bg-background transition-colors">
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mb-2 mx-auto">
                    <capability.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-sm mb-1">{capability.title}</h3>
                  <p className="text-xs text-muted-foreground mb-2 leading-relaxed">{capability.description}</p>
                  <Badge variant="secondary" className="text-xs py-0 px-2">{capability.feature}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};