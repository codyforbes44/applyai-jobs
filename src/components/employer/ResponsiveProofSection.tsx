
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { ResponsiveCard } from "@/components/ui/responsive-components";
import { TouchFriendly } from "@/components/ui/mobile-components";
import { Timer, PiggyBank, Star } from "lucide-react";

export default function ResponsiveProofSection() {
  const metrics = [
    {
      icon: Timer,
      label: "Time-to-Hire",
      value: "-70%",
      description: "Average reduction after 30 days"
    },
    {
      icon: PiggyBank,
      label: "Cost per Hire",
      value: "-40%",
      description: "Through screening automation"
    },
    {
      icon: Star,
      label: "Quality of Hire",
      value: "+25%",
      description: "Based on 90-day retention"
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
          {metrics.map((metric, index) => {
            const Icon = metric.icon;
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
                    <ResponsiveStack
                      direction={{ mobile: 'row' }}
                      gap="sm"
                      align="center"
                      className="text-center justify-center"
                    >
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                      <ResponsiveText
                        as="h3"
                        size={{ mobile: 'sm', tabletPortrait: 'base' }}
                        weight="semibold"
                        className="text-foreground"
                      >
                        {metric.label}
                      </ResponsiveText>
                    </ResponsiveStack>
                    
                    <ResponsiveText
                      size={{ mobile: '2xl', tabletPortrait: '3xl' }}
                      weight="bold"
                      className="text-primary"
                    >
                      {metric.value}
                    </ResponsiveText>
                    
                    <ResponsiveText
                      size={{ mobile: 'xs', tabletPortrait: 'sm' }}
                      align={{ mobile: 'center' }}
                      className="text-muted-foreground"
                    >
                      {metric.description}
                    </ResponsiveText>
                  </ResponsiveStack>
                </ResponsiveCard>
              </TouchFriendly>
            );
          })}
        </ResponsiveGrid>
      </ResponsiveContainer>
    </section>
  );
}
