import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { ResponsiveCard } from "@/components/ui/responsive-components";
import { TouchFriendly } from "@/components/ui/mobile-components";
import { Shield, Clock, Mic, AlertTriangle } from "lucide-react";

export default function ResponsiveProofSection() {
  const capabilities = [
    {
      icon: Shield,
      label: "Fraud Prevention",
      description: "Multi-layer verification filters out fake applicants"
    },
    {
      icon: Clock,
      label: "24/7 Availability",
      description: "AI interviews remove scheduling bottlenecks"
    },
    {
      icon: Mic,
      label: "Voice AI Assessment",
      description: "Natural conversations evaluate real skills"
    }
  ];

  return (
    <section className="py-8 sm:py-12 lg:py-16 bg-secondary/5">
      <ResponsiveContainer maxWidth="xl" padding="lg">
        <ResponsiveGrid 
          cols={{ 
            mobile: 1, 
            tabletPortrait: 2,
            tabletLandscape: 3 
          }}
          gap="md"
        >
          {capabilities.map((capability, index) => {
            const Icon = capability.icon;
            return (
              <TouchFriendly key={index}>
                <ResponsiveCard 
                  hover={true}
                  padding="md"
                  className="text-center h-full"
                >
                  <ResponsiveStack
                    direction={{ mobile: 'col' }}
                    gap="sm"
                    align="center"
                  >
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    
                    <ResponsiveText
                      as="h3"
                      size={{ mobile: 'base', tabletPortrait: 'lg' }}
                      weight="semibold"
                      className="text-foreground"
                    >
                      {capability.label}
                    </ResponsiveText>
                    
                    <ResponsiveText
                      size={{ mobile: 'xs', tabletPortrait: 'sm' }}
                      align={{ mobile: 'center' }}
                      className="text-muted-foreground"
                    >
                      {capability.description}
                    </ResponsiveText>
                  </ResponsiveStack>
                </ResponsiveCard>
              </TouchFriendly>
            );
          })}
        </ResponsiveGrid>
        
        <div className="mt-6 p-3 bg-muted/50 rounded-lg flex items-start gap-2 text-center justify-center">
          <AlertTriangle className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
          <ResponsiveText size={{ mobile: 'xs' }} className="text-muted-foreground">
            Results vary by industry and implementation
          </ResponsiveText>
        </div>
      </ResponsiveContainer>
    </section>
  );
}
