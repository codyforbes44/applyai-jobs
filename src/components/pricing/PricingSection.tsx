import { PricingHeader } from "./PricingHeader";
import { PricingGrid } from "./PricingGrid";
import { PricingFAQ } from "./PricingFAQ";
import { FloatingVoiceCTA } from "@/components/voice/FloatingVoiceCTA";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, Mic, Zap, Shield } from "lucide-react";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from "@/components/ui/responsive";

export const PricingSection = () => {
  const aiFeatures = [
    {
      icon: Brain,
      title: "OpenAI & Anthropic",
      description: "Advanced AI for intelligent job matching and analysis",
      badge: "GPT-4 & Claude",
      badgeVariant: "secondary" as const,
      iconBg: "bg-primary/10",
      iconColor: "text-primary"
    },
    {
      icon: Mic,
      title: "ElevenLabs Voice",
      description: "Natural voice interviews with AI-powered analysis",
      badge: "Real-time AI",
      badgeVariant: "outline" as const,
      iconBg: "bg-blue-100 dark:bg-blue-900/20",
      iconColor: "text-blue-600 dark:text-blue-400"
    },
    {
      icon: Zap,
      title: "Instant Processing",
      description: "Real-time AI feedback and personalized recommendations",
      badge: "Lightning Fast",
      badgeVariant: "secondary" as const,
      iconBg: "bg-green-100 dark:bg-green-900/20",
      iconColor: "text-green-600 dark:text-green-400"
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "Bank-level security with encrypted data processing",
      badge: "SOC 2 Compliant",
      badgeVariant: "outline" as const,
      iconBg: "bg-purple-100 dark:bg-purple-900/20",
      iconColor: "text-purple-600 dark:text-purple-400"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/10 to-background">
      <ResponsiveContainer maxWidth="xl" padding="md" className="py-10 sm:py-12 lg:py-16 space-y-10 sm:space-y-12 lg:space-y-16">
        <PricingHeader />
        
        {/* AI Features Showcase */}
        <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="p-4 sm:p-6 lg:p-8">
            <div className="text-center mb-6 sm:mb-8">
              <ResponsiveText 
                as="h2" 
                size={{ mobile: 'xl', tabletPortrait: '2xl' }} 
                weight="bold"
                className="mb-3 sm:mb-4"
              >
                Powered by Advanced AI Technology
              </ResponsiveText>
              <ResponsiveText 
                size={{ mobile: 'sm', tabletPortrait: 'base' }}
                className="text-muted-foreground max-w-2xl mx-auto"
              >
                Experience the future of recruitment with our cutting-edge AI capabilities
              </ResponsiveText>
            </div>
            
            <ResponsiveGrid 
              cols={{ mobile: 1, tabletPortrait: 2, desktop: 4 }} 
              gap="md"
            >
              {aiFeatures.map((feature, idx) => (
                <div key={idx} className="text-center p-3 sm:p-4">
                  <div className={`p-2.5 sm:p-3 ${feature.iconBg} rounded-full w-fit mx-auto mb-2 sm:mb-3`}>
                    <feature.icon className={`h-5 w-5 sm:h-6 sm:w-6 ${feature.iconColor}`} />
                  </div>
                  <h3 className="font-semibold mb-1.5 sm:mb-2 text-sm sm:text-base">{feature.title}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground">{feature.description}</p>
                  <Badge variant={feature.badgeVariant} className="mt-2 text-xs">
                    {feature.badge}
                  </Badge>
                </div>
              ))}
            </ResponsiveGrid>
          </CardContent>
        </Card>
        
        <PricingGrid />
        <PricingFAQ />
      </ResponsiveContainer>
      <FloatingVoiceCTA alwaysVisible position="bottom-right" />
    </div>
  );
};
