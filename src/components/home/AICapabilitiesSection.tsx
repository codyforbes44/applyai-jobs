import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, BrainCircuit, MessageSquare, BarChart3 } from "lucide-react";

interface AICapability {
  icon: any;
  title: string;
  mobileTitle: string;
  description: string;
  mobileDescription: string;
  feature: string;
  mobileFeature: string;
  benefit: string;
}

export const AICapabilitiesSection = () => {
  const aiCapabilities: AICapability[] = [
    {
      icon: Mic,
      title: "Voice AI Interviews",
      mobileTitle: "Voice AI",
      description: "Natural conversation with advanced voice AI powered by ElevenLabs",
      mobileDescription: "Natural conversation with advanced voice technology",
      feature: "Real-time voice analysis",
      mobileFeature: "Real-time analysis",
      benefit: "More natural interview experience"
    },
    {
      icon: BrainCircuit,
      title: "Intelligent Screening",
      mobileTitle: "Smart Screening",
      description: "GPT-4 powered resume analysis and candidate evaluation",
      mobileDescription: "AI-powered resume analysis and evaluation",
      feature: "Advanced pattern recognition",
      mobileFeature: "Instant matching",
      benefit: "Faster, more accurate matching"
    },
    {
      icon: MessageSquare,
      title: "Dynamic Questioning",
      mobileTitle: "Dynamic Questions",
      description: "AI generates personalized questions based on job requirements",
      mobileDescription: "Personalized questions for each role",
      feature: "Adaptive questioning flow",
      mobileFeature: "Adaptive flow",
      benefit: "Role-specific assessments"
    },
    {
      icon: BarChart3,
      title: "Real-time Analytics",
      mobileTitle: "Fair Scoring",
      description: "Instant performance insights and bias-free scoring",
      mobileDescription: "Bias-free evaluation and insights",
      feature: "Multi-dimensional analysis",
      mobileFeature: "Objective results",
      benefit: "Fair, objective evaluation"
    }
  ];

  return (
    <section className="py-12 md:py-16 bg-gradient-to-br from-accent/20 via-muted/10 to-primary/5 md:bg-accent/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 md:mb-12 animate-fade-in md:animate-none">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-3 md:mb-4 animate-fade-in-up md:animate-none">
            <span className="md:hidden">Powered by Advanced AI</span>
            <span className="hidden md:inline">Advanced AI Capabilities</span>
          </h2>
          <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-slide-in-left md:animate-none">
            <span className="md:hidden">Next-generation interview technology</span>
            <span className="hidden md:inline">Powered by cutting-edge AI technology for superior interview experiences</span>
          </p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {aiCapabilities.map((capability, index) => (
            <Card 
              key={index} 
              className="group hover:shadow-lg transition-all duration-300 border-0 bg-background/80 md:bg-background/80 backdrop-blur-md md:backdrop-blur-sm hover:bg-background hover:scale-105 md:hover:scale-100 rounded-2xl md:rounded-lg animate-scale-in md:animate-none"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardContent className="p-4 md:p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="w-12 h-12 md:w-16 md:h-16 bg-primary/10 rounded-full flex items-center justify-center mb-3 md:mb-4 group-hover:bg-primary/20 transition-colors">
                    <capability.icon className="h-6 w-6 md:h-8 md:w-8 text-primary" />
                  </div>
                  <h3 className="font-semibold text-sm md:text-lg mb-2">
                    <span className="md:hidden">{capability.mobileTitle}</span>
                    <span className="hidden md:inline">{capability.title}</span>
                  </h3>
                  <p className="text-xs md:text-sm text-muted-foreground mb-3 leading-relaxed">
                    <span className="md:hidden">{capability.mobileDescription}</span>
                    <span className="hidden md:inline">{capability.description}</span>
                  </p>
                  <Badge variant="secondary" className="text-xs py-1 px-3 bg-primary/10 text-primary border-primary/20 md:bg-secondary md:text-secondary-foreground md:border-secondary">
                    <span className="md:hidden">{capability.mobileFeature}</span>
                    <span className="hidden md:inline">{capability.feature}</span>
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};