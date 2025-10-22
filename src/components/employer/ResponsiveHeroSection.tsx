
import { ResponsiveContainer, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { ResponsiveButton } from "@/components/ui/responsive-components";
import { TouchFriendly } from "@/components/ui/mobile-components";
import { Building2, MessageSquare } from "lucide-react";

interface ResponsiveHeroSectionProps {
  onStartChat: () => void;
}

export default function ResponsiveHeroSection({ onStartChat }: ResponsiveHeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/20 py-12 sm:py-16 lg:py-20">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <ResponsiveContainer maxWidth="xl" padding="lg" className="relative">
        <div className="text-center animate-fade-in">
          <div className="inline-flex items-center px-3 py-2 sm:px-4 bg-primary/10 rounded-full mb-4 sm:mb-6 animate-scale-in">
            <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-primary mr-2" />
            <span className="text-xs sm:text-sm font-medium text-primary">Employer Partnership</span>
          </div>
          
          <ResponsiveStack
            direction={{ mobile: 'col' }}
            gap="lg"
            align="center"
            className="max-w-4xl mx-auto"
          >
            <ResponsiveText
              as="h1"
              size={{ 
                mobile: '3xl', 
                tabletPortrait: '4xl', 
                tabletLandscape: '5xl', 
                desktop: '6xl' 
              }}
              weight="bold"
              align={{ mobile: 'center' }}
              className="text-foreground leading-tight"
            >
              Partner with{" "}
              <span className="bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
                Apply AI
              </span>
            </ResponsiveText>
            
            <ResponsiveText
              size={{ 
                mobile: 'lg', 
                tabletPortrait: 'xl',
                desktop: '2xl'
              }}
              align={{ mobile: 'center' }}
              className="text-muted-foreground max-w-3xl leading-relaxed"
            >
              Join our community of innovative employers and revolutionize your hiring process with 
              AI-powered candidate matching and screening.
            </ResponsiveText>
            
            <TouchFriendly>
              <ResponsiveButton
                size={{ mobile: "lg", tabletLandscape: "lg" }}
                fullWidth={{ mobile: true, tabletPortrait: false }}
                onClick={onStartChat}
                className="bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary transform hover:scale-105 transition-all duration-300 shadow-lg"
              >
                <MessageSquare className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                <span className="text-sm sm:text-base">
                  Reduce Time-to-Hire by 70% — Talk to Us
                </span>
              </ResponsiveButton>
            </TouchFriendly>
          </ResponsiveStack>
        </div>
      </ResponsiveContainer>
    </section>
  );
}
