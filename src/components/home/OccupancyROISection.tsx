import { Calculator, Shield, Clock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText } from "@/components/ui/responsive";

export const OccupancyROISection = () => {
  const benefits = [
    { 
      icon: Shield, 
      label: "Fraud Prevention",
      description: "Filter out fake applicants before they waste your time"
    },
    { 
      icon: Users, 
      label: "Quality Hires",
      description: "Skills-based assessment identifies genuinely qualified candidates"
    },
    { 
      icon: Clock, 
      label: "Faster Screening",
      description: "24/7 AI interviews remove scheduling bottlenecks"
    },
    { 
      icon: Calculator, 
      label: "Better Retention",
      description: "Verified candidates with real skills stay longer"
    }
  ];

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-gradient-to-b from-primary/5 to-background">
      <ResponsiveContainer maxWidth="xl" padding="md">
        <div className="text-center mb-8 sm:mb-12">
          <ResponsiveText
            as="h2"
            size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
            weight="bold"
            align={{ mobile: 'center' }}
            className="mb-4"
          >
            Hiring That{" "}
            <span className="bg-gradient-to-r from-primary to-success bg-clip-text text-transparent">
              Protects Your Investment
            </span>
          </ResponsiveText>
          <ResponsiveText
            size={{ mobile: 'base', tabletPortrait: 'lg', desktop: 'xl' }}
            align={{ mobile: 'center' }}
            className="text-muted-foreground max-w-3xl mx-auto"
          >
            Focus on <strong>quality over speed</strong> — verified candidates with real skills 
            reduce turnover and protect your hiring investment.
          </ResponsiveText>
        </div>

        <ResponsiveGrid 
          cols={{ mobile: 1, tabletPortrait: 2, desktop: 4 }} 
          gap="md"
          className="mb-8 sm:mb-12"
        >
          {benefits.map((benefit, idx) => {
            const Icon = benefit.icon;
            return (
              <Card key={idx} className="p-5 sm:p-6 text-center hover:shadow-lg transition-shadow active:scale-[0.98]">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3 sm:mb-4">
                  <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                </div>
                <div className="text-sm sm:text-base font-semibold mb-2">{benefit.label}</div>
                <p className="text-xs sm:text-sm text-muted-foreground">{benefit.description}</p>
              </Card>
            );
          })}
        </ResponsiveGrid>

        <div className="text-center">
          <Button size="lg" asChild className="min-h-[48px] w-full sm:w-auto">
            <a href="/employer-partnership">
              <Calculator className="mr-2 h-5 w-5" />
              Learn More
            </a>
          </Button>
          <p className="text-xs sm:text-sm text-muted-foreground mt-4">
            See how fraud prevention and AI assessment can improve your hiring
          </p>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
