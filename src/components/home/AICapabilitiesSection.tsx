import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, BrainCircuit, MessageSquare, BarChart3 } from "lucide-react";

interface AICapability {
  icon: any;
  title: string;
  description: string;
  feature: string;
  benefit: string;
}

export const AICapabilitiesSection = () => {
  const aiCapabilities: AICapability[] = [
    {
      icon: Mic,
      title: "Voice AI Interviews",
      description: "Natural conversation with advanced voice AI powered by ElevenLabs",
      feature: "Real-time voice analysis",
      benefit: "More natural interview experience"
    },
    {
      icon: BrainCircuit,
      title: "Intelligent Screening",
      description: "GPT-4 powered resume analysis and candidate evaluation",
      feature: "Advanced pattern recognition",
      benefit: "Faster, more accurate matching"
    },
    {
      icon: MessageSquare,
      title: "Dynamic Questioning",
      description: "AI generates personalized questions based on job requirements",
      feature: "Adaptive questioning flow",
      benefit: "Role-specific assessments"
    },
    {
      icon: BarChart3,
      title: "Real-time Analytics",
      description: "Instant performance insights and bias-free scoring",
      feature: "Multi-dimensional analysis",
      benefit: "Fair, objective evaluation"
    }
  ];

  return (
    <section className="py-16 bg-accent/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Advanced AI Capabilities</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Powered by cutting-edge AI technology for superior interview experiences
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {aiCapabilities.map((capability, index) => (
            <Card key={index} className="group hover:shadow-lg transition-all duration-300 border-0 bg-background/80">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <capability.icon className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{capability.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{capability.description}</p>
                  <Badge variant="secondary" className="text-xs">{capability.feature}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};