import { Badge } from "@/components/ui/badge";
import { Sparkles, Zap, Shield, Target } from "lucide-react";
import { ResponsiveContainer, ResponsiveText } from "@/components/ui/responsive";

export default function FeaturesHero() {
  const highlights = [
    { icon: Zap, text: "AI-Powered", color: "text-yellow-500" },
    { icon: Target, text: "Smart Matching", color: "text-blue-500" },
    { icon: Shield, text: "Enterprise Secure", color: "text-green-500" },
    { icon: Sparkles, text: "24/7 Available", color: "text-purple-500" }
  ];

  return (
    <section className="relative py-12 sm:py-16 lg:py-20 overflow-hidden bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
      
      <ResponsiveContainer maxWidth="xl" padding="md" className="relative z-10">
        <div className="text-center animate-fade-in">
          <Badge variant="outline" className="mb-4 sm:mb-6 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm border-primary/30 bg-primary/5">
            ✨ Next-Generation Recruitment Platform
          </Badge>
          
          <ResponsiveText 
            as="h1" 
            size={{ mobile: '3xl', tabletPortrait: '4xl', tabletLandscape: '5xl', desktop: '6xl' }} 
            weight="bold"
            className="text-foreground mb-4 sm:mb-6 leading-tight"
          >
            Powerful Features That
            <span className="block bg-gradient-to-r from-primary via-primary-hover to-secondary bg-clip-text text-transparent">
              Transform Hiring
            </span>
          </ResponsiveText>
          
          <ResponsiveText 
            size={{ mobile: 'base', tabletPortrait: 'lg', desktop: 'xl' }}
            className="text-muted-foreground max-w-3xl mx-auto mb-6 sm:mb-8 px-2"
          >
            From AI-powered interviews to intelligent job matching, discover how Apply AI revolutionizes 
            the way companies hire and candidates find their dream jobs.
          </ResponsiveText>
          
          {/* Feature Highlights - Touch-friendly on mobile */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-4 max-w-4xl mx-auto">
            {highlights.map((highlight, idx) => (
              <div 
                key={idx}
                className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 min-h-[44px] rounded-full bg-background/80 backdrop-blur-sm border border-primary/10 hover:border-primary/30 transition-all duration-300 hover:scale-105 active:scale-[0.98]"
              >
                <highlight.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${highlight.color}`} />
                <span className="text-xs sm:text-sm font-medium">{highlight.text}</span>
              </div>
            ))}
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
}
