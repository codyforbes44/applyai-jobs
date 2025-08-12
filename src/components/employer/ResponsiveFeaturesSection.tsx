import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { ResponsiveCard, ResponsiveButton } from "@/components/ui/responsive-components";
import { TouchFriendly } from "@/components/ui/mobile-components";
import { CheckCircle, MessageSquare } from "lucide-react";

interface ResponsiveFeaturesSectionProps {
  onStartChat: () => void;
}

export default function ResponsiveFeaturesSection({ onStartChat }: ResponsiveFeaturesSectionProps) {
  const features = [
    "Priority job listing placement",
    "Access to AI-generated candidate insights",
    "Dedicated account management",
    "Custom integration support",
    "Analytics and hiring metrics",
    "Early access to new features"
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <ResponsiveContainer maxWidth="xl" padding="lg">
        <ResponsiveGrid 
          cols={{ 
            xs: 1, 
            lg: 2 
          }} 
          gap="xl"
          className="items-center"
        >
          <ResponsiveStack
            direction={{ xs: 'col' }}
            gap="lg"
          >
            <ResponsiveText
              as="h3"
              size={{ xs: '2xl', sm: '3xl' }}
              weight="bold"
              className="text-foreground"
            >
              Comprehensive Partnership Benefits
            </ResponsiveText>
            
            <ResponsiveText
              size={{ xs: 'base', sm: 'lg' }}
              className="text-muted-foreground"
            >
              As an AI Apply community partner, you'll gain access to exclusive features 
              and services designed to streamline your hiring process.
            </ResponsiveText>
            
            <div className="space-y-3 sm:space-y-4">
              {features.map((feature, index) => (
                <ResponsiveStack
                  key={index}
                  direction={{ xs: 'row' }}
                  gap="sm"
                  align="start"
                >
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0 mt-0.5" />
                  <ResponsiveText
                    size={{ xs: 'sm', sm: 'base' }}
                    className="text-foreground"
                  >
                    {feature}
                  </ResponsiveText>
                </ResponsiveStack>
              ))}
            </div>
          </ResponsiveStack>
          
          <div className="relative">
            <ResponsiveCard 
              padding="lg"
              className="bg-gradient-to-br from-primary/5 to-accent/10 border-primary/20"
            >
              <ResponsiveStack
                direction={{ xs: 'col' }}
                gap="lg"
                align="center"
              >
                <div className="text-center space-y-4">
                  <ResponsiveText
                    as="h4"
                    size={{ xs: 'xl', sm: '2xl' }}
                    weight="bold"
                    align={{ xs: 'center' }}
                    className="text-foreground"
                  >
                    Ready to Get Started?
                  </ResponsiveText>
                  <ResponsiveText
                    size={{ xs: 'base', sm: 'lg' }}
                    align={{ xs: 'center' }}
                    className="text-muted-foreground"
                  >
                    Let's discuss how AI Apply can transform your hiring process
                  </ResponsiveText>
                </div>
                
                <TouchFriendly className="w-full">
                  <ResponsiveButton
                    size={{ xs: "lg" }}
                    fullWidth={{ xs: true }}
                    onClick={onStartChat}
                    className="bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary"
                  >
                    <MessageSquare className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                    <span className="text-sm sm:text-base">
                      Chat with Our Partnership Team
                    </span>
                  </ResponsiveButton>
                </TouchFriendly>
              </ResponsiveStack>
            </ResponsiveCard>
          </div>
        </ResponsiveGrid>
      </ResponsiveContainer>
    </section>
  );
}