
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { ResponsiveCard } from "@/components/ui/responsive-components";
import { EmployerLeadForm } from "./EmployerLeadForm";
import { CheckCircle } from "lucide-react";

export default function ResponsiveLeadSection() {
  const benefits = [
    "GDPR/CCPA compliant",
    "SOC 2-aligned practices", 
    "No spam, unsubscribe anytime"
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <ResponsiveContainer maxWidth="lg" padding="lg">
        <ResponsiveGrid 
          cols={{ 
            mobile: 1, 
            desktop: 2 
          }} 
          gap="xl"
          className="items-start"
        >
          <ResponsiveStack
            direction={{ mobile: 'col' }}
            gap="lg"
          >
            <ResponsiveText
              as="h2"
              size={{ mobile: '2xl', tabletPortrait: '3xl' }}
              weight="bold"
              className="text-foreground"
            >
              See AI Apply in action
            </ResponsiveText>
            
            <ResponsiveText
              size={{ mobile: 'base', tabletPortrait: 'lg' }}
              className="text-muted-foreground"
            >
              Share your hiring goals and we'll tailor a short demo. No commitment.
            </ResponsiveText>
            
            <div className="space-y-2 sm:space-y-3">
              {benefits.map((benefit, index) => (
                <ResponsiveStack
                  key={index}
                  direction={{ mobile: 'row' }}
                  gap="sm"
                  align="center"
                >
                  <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-success flex-shrink-0" />
                  <ResponsiveText
                    size={{ mobile: 'sm', tabletPortrait: 'base' }}
                    className="text-foreground"
                  >
                    {benefit}
                  </ResponsiveText>
                </ResponsiveStack>
              ))}
            </div>
          </ResponsiveStack>
          
          <div className="relative">
            <div className="sticky top-8 sm:top-16 lg:top-24">
            <ResponsiveCard 
              className="shadow-lg border-primary/10"
              padding="md"
            >
                <EmployerLeadForm />
              </ResponsiveCard>
            </div>
          </div>
        </ResponsiveGrid>
      </ResponsiveContainer>
    </section>
  );
}
