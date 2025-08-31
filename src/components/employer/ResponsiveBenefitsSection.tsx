
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { ResponsiveCard, ResponsiveButton } from "@/components/ui/responsive-components";
import { TouchFriendly } from "@/components/ui/mobile-components";
import { Badge } from "@/components/ui/badge";
import { Users, Zap, TrendingUp, Building2 } from "lucide-react";

export default function ResponsiveBenefitsSection() {
  const benefits = [
    {
      icon: Users,
      title: "Access Top Talent",
      description: "Connect with pre-screened candidates who have already been evaluated by our AI system.",
      highlight: "95% match accuracy"
    },
    {
      icon: Zap,
      title: "AI-Powered Screening",
      description: "Save time with automated initial screenings that identify the best candidates instantly.",
      highlight: "70% faster hiring"
    },
    {
      icon: TrendingUp,
      title: "Enhanced Visibility",
      description: "Your job listings get featured to candidates who are actively seeking opportunities.",
      highlight: "3x more applications"
    },
    {
      icon: Building2,
      title: "Brand Partnership",
      description: "Join our community of forward-thinking employers leading the future of recruitment.",
      highlight: "Premium branding"
    }
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-secondary/5">
      <ResponsiveContainer maxWidth="xl" padding="lg">
        <div className="text-center mb-8 sm:mb-12 lg:mb-16">
          <ResponsiveText
            as="h2"
            size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
            weight="bold"
            align={{ mobile: 'center' }}
            className="text-foreground mb-4"
          >
            Why Partner with AI Apply?
          </ResponsiveText>
          <ResponsiveText
            size={{ mobile: 'base', tabletPortrait: 'lg' }}
            align={{ mobile: 'center' }}
            className="text-muted-foreground max-w-2xl mx-auto"
          >
            Transform your recruitment process with cutting-edge AI technology and access to 
            a curated talent pool.
          </ResponsiveText>
        </div>

        <ResponsiveGrid 
          cols={{ 
            mobile: 1, 
            tabletPortrait: 2, 
            desktop: 4 
          }}
          gap="lg"
        >
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <TouchFriendly key={index}>
                <ResponsiveCard 
                  hover={true}
                  className="h-full border-primary/10 group"
                >
                  <ResponsiveStack
                    direction={{ mobile: 'col' }}
                    gap="md"
                    className="h-full"
                  >
                    <ResponsiveStack
                      direction={{ mobile: 'row' }}
                      justify="between"
                      align="start"
                      className="w-full"
                    >
                      <div className="p-3 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                        <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {benefit.highlight}
                      </Badge>
                    </ResponsiveStack>

                    <div className="flex-1 space-y-3">
                      <ResponsiveText
                        as="h3"
                        size={{ mobile: 'lg', tabletPortrait: 'xl' }}
                        weight="semibold"
                        className="text-foreground"
                      >
                        {benefit.title}
                      </ResponsiveText>
                      <ResponsiveText
                        size={{ mobile: 'sm', tabletPortrait: 'base' }}
                        className="text-muted-foreground leading-relaxed"
                      >
                        {benefit.description}
                      </ResponsiveText>
                    </div>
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
