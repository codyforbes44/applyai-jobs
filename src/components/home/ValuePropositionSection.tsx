import { Clock, FileCheck, MessageSquare } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";

export const ValuePropositionSection = () => {
  const comparisons = [
    {
      problem: "30% of applicants are fraudulent or automated",
      solution: "AI verification saves $XXX,XXX in wasted screening time",
      icon: FileCheck,
    },
    {
      problem: "Traditional hiring focuses on speed",
      solution: "We focus on retention and occupancy",
      icon: Clock,
    },
    {
      problem: "Bad hires cost 6x salary in turnover",
      solution: "Quality hires stay 8 months longer",
      icon: MessageSquare,
    },
  ];

  return (
    <section className="py-12 sm:py-16 md:py-24 bg-gradient-to-b from-background to-accent/5">
      <ResponsiveContainer maxWidth="xl" padding="lg">
        <div className="text-center mb-8 sm:mb-12">
          <ResponsiveText
            as="h2"
            size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
            weight="bold"
            align={{ mobile: 'center' }}
            className="mb-3 sm:mb-4"
          >
            Hiring That{" "}
            <span className="bg-gradient-to-r from-primary to-success bg-clip-text text-transparent">
              Protects Occupancy
            </span>
          </ResponsiveText>
          <ResponsiveText
            size={{ mobile: 'base', tabletPortrait: 'lg' }}
            align={{ mobile: 'center' }}
            className="text-muted-foreground max-w-2xl mx-auto"
          >
            Focus on retention over speed. Better hires stay longer, cost less, and protect your earnings. This is the productive friction button.
          </ResponsiveText>
        </div>

        <ResponsiveGrid
          cols={{ mobile: 1, tabletPortrait: 3 }}
          gap="lg"
        >
          {comparisons.map((item, index) => {
            const Icon = item.icon;
            return (
              <Card key={index} className="p-4 sm:p-6 hover:shadow-lg transition-shadow">
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-destructive/10 rounded-lg flex items-center justify-center mb-3 sm:mb-4">
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-destructive" />
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground line-through mb-2 sm:mb-3">
                    {item.problem}
                  </p>
                  <div className="w-full h-px bg-gradient-to-r from-transparent via-primary to-transparent mb-2 sm:mb-3"></div>
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-3 sm:mb-4">
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-foreground">
                    {item.solution}
                  </p>
                </div>
              </Card>
            );
          })}
        </ResponsiveGrid>

        <div className="mt-8 sm:mt-12 bg-success/5 rounded-xl p-6 sm:p-8 border border-success/20">
          <ResponsiveStack
            direction={{ mobile: 'col', tabletLandscape: 'row' }}
            gap="md"
            align="center"
            justify="between"
          >
            <div className="flex-1">
              <ResponsiveText
                as="h3"
                size={{ mobile: 'lg', tabletPortrait: 'xl', desktop: '2xl' }}
                weight="bold"
                className="mb-2"
              >
                Occupancy-Focused Hiring
              </ResponsiveText>
              <ResponsiveText
                size={{ mobile: 'xs', tabletPortrait: 'sm', desktop: 'base' }}
                className="text-muted-foreground"
              >
                Every interview includes 6-layer fraud prevention: Light-touch registration → MFA verification → 
                AI voice interview with anti-deepfake → Behavioral analysis → Background & ID verification → 
                Knowledge-based authentication. Stop fraudulent applicants and protect your earnings.
              </ResponsiveText>
            </div>
            <div className="flex gap-6 sm:gap-8 text-center shrink-0">
              <div>
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-success">6x</div>
                <div className="text-xs sm:text-sm text-muted-foreground">ROI Per Hire</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-success">30%</div>
                <div className="text-xs sm:text-sm text-muted-foreground">Fraud Reduction</div>
              </div>
            </div>
          </ResponsiveStack>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
