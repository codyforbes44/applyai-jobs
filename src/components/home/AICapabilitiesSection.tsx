import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, BrainCircuit, MessageSquare, BarChart3 } from "lucide-react";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from "@/components/ui/responsive";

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
      benefit: "Professional interview experience"
    },
    {
      icon: BrainCircuit,
      title: "Intelligent Screening",
      mobileTitle: "Smart Screening",
      description: "GPT-4 powered resume analysis and candidate evaluation",
      mobileDescription: "AI-powered resume analysis and evaluation",
      feature: "Advanced pattern recognition",
      mobileFeature: "Instant matching",
      benefit: "Faster, more accurate hiring"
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
    <section className="py-10 sm:py-12 md:py-16 bg-gradient-to-br from-accent/20 via-muted/10 to-primary/5 md:bg-accent/30">
      <ResponsiveContainer maxWidth="xl" padding="lg">
        <div className="text-center mb-6 sm:mb-8 md:mb-12 animate-fade-in md:animate-none">
          <ResponsiveText
            as="h2"
            size={{ mobile: 'xl', tabletPortrait: '2xl', tabletLandscape: '3xl', desktop: '4xl' }}
            weight="bold"
            align={{ mobile: 'center' }}
            className="mb-2 sm:mb-3 md:mb-4 animate-fade-in-up md:animate-none"
          >
            <span className="md:hidden">Powered by Advanced AI</span>
            <span className="hidden md:inline">Advanced AI Technology</span>
          </ResponsiveText>
          <ResponsiveText
            size={{ mobile: 'sm', tabletPortrait: 'base', tabletLandscape: 'lg', desktop: 'xl' }}
            align={{ mobile: 'center' }}
            className="text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-slide-in-left md:animate-none"
          >
            <span className="md:hidden">Next-generation hiring technology</span>
            <span className="hidden md:inline">Powered by cutting-edge AI for superior hiring experiences</span>
          </ResponsiveText>
        </div>
        
        <ResponsiveGrid
          cols={{ mobile: 2, tabletLandscape: 2, desktop: 4 }}
          gap="sm"
        >
          {aiCapabilities.map((capability, index) => (
            <Card 
              key={index} 
              className="group hover:shadow-lg transition-all duration-300 border-0 bg-background/80 md:bg-background/80 backdrop-blur-md md:backdrop-blur-sm hover:bg-background hover:scale-105 md:hover:scale-100 rounded-2xl md:rounded-lg animate-scale-in md:animate-none"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardContent className="p-3 sm:p-4 md:p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 bg-primary/10 rounded-full flex items-center justify-center mb-2 sm:mb-3 md:mb-4 group-hover:bg-primary/20 transition-colors">
                    <capability.icon className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8 text-primary" />
                  </div>
                  <h3 className="font-semibold text-xs sm:text-sm md:text-lg mb-1 sm:mb-2">
                    <span className="md:hidden">{capability.mobileTitle}</span>
                    <span className="hidden md:inline">{capability.title}</span>
                  </h3>
                  <p className="text-[10px] sm:text-xs md:text-sm text-muted-foreground mb-2 sm:mb-3 leading-relaxed">
                    <span className="md:hidden">{capability.mobileDescription}</span>
                    <span className="hidden md:inline">{capability.description}</span>
                  </p>
                  <Badge variant="secondary" className="text-[10px] sm:text-xs py-0.5 sm:py-1 px-2 sm:px-3 bg-primary/10 text-primary border-primary/20 md:bg-secondary md:text-secondary-foreground md:border-secondary">
                    <span className="md:hidden">{capability.mobileFeature}</span>
                    <span className="hidden md:inline">{capability.feature}</span>
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </ResponsiveGrid>
      </ResponsiveContainer>
    </section>
  );
};
