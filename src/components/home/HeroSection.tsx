import { memo } from "react";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Shield, TrendingUp, BadgeCheck, Bot } from "lucide-react";
import { cn } from "@/lib/utils";
import { useHiringStats } from "@/hooks/useHiringStats";
import { useIsMobile, useIsTablet } from "@/hooks/use-mobile";

export const HeroSection = memo(() => {
  const { hiredThisMonth, loading } = useHiringStats();
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const isNonDesktop = isMobile || isTablet;

  const benefits = [
    { icon: Shield, text: "Deepfake Defense", color: "text-destructive" },
    { icon: BadgeCheck, text: "Merit / Skill Validation ", color: "text-primary" },
    { icon: Bot, text: "Resume Alteration Proof", color: "text-success" },
  ];

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/20">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-pulse" />
      <div
        className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse"
        style={{ animationDelay: "1s" }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-12">
        <div className="text-center animate-fade-in">
          {/* Trust Badges */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-6">
            <Badge variant="destructive" className="px-4 py-2 text-sm">
              🎯 Achieve 100% Occupancy on Critical Positions
            </Badge>
            <Badge variant="secondary" className="px-4 py-2 text-sm">
              📈 Increase Assessment Quality by 600%
            </Badge>
          </div>

          {/* Main Headline */}
          <h1
            className={cn(
              "text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 leading-tight",
              "max-w-5xl mx-auto",
            )}
          >
            Stop Fraudulent Applicants.{" "}
            <span className="bg-gradient-to-r from-primary via-primary-hover to-success bg-clip-text text-transparent">
              Protect Your Earnings.
            </span>
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-8 leading-relaxed px-4">
            The FTC reports that job scams have escalated by lost revenues by 400% while hiring managers are reporting
            31% of interviews are using fake identities and 35% have someone else participating.
          </p>

          {/* Benefits Grid - Mobile Optimized */}
          <div className="flex flex-wrap justify-center gap-3 max-w-4xl mx-auto mb-8 px-4">
            {benefits.map((benefit, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row items-center gap-2 p-3 rounded-lg bg-background/50 backdrop-blur-sm border border-primary/10 hover:border-primary/30 transition-all duration-300 hover:scale-105"
              >
                <benefit.icon className={cn("h-5 w-5", benefit.color)} />
                <span className="text-xs sm:text-sm font-medium text-center sm:text-left">{benefit.text}</span>
              </div>
            ))}
          </div>

          <p className="text-xs sm:text-sm text-muted-foreground mb-12 px-4">
            ✓ Two Way Trust • ✓ Transparency • ✓ Secure Brand Position
          </p>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto px-4">
            <div className="text-center p-6 rounded-xl bg-background/50 backdrop-blur-sm border border-success/20 hover:border-success/40 transition-all duration-300 hover:shadow-lg">
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="h-6 w-6 text-success" />
              </div>
              <h2 className="font-semibold mb-2 text-base sm:text-lg">Trade Positions</h2>
              <p className="text-sm text-muted-foreground">
                Offer Critical Skilled and Resumeless Talent a Way to Affirm Licensing and Safety First Experiences
              </p>
            </div>

            <div className="text-center p-6 rounded-xl bg-background/50 backdrop-blur-sm border border-destructive/20 hover:border-destructive/40 transition-all duration-300 hover:shadow-lg">
              <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Shield className="h-6 w-6 text-destructive" />
              </div>
              <h2 className="font-semibold mb-2 text-base sm:text-lg">Cyber Positions</h2>
              <p className="text-sm text-muted-foreground">
                Eliminate Wasting Scarce IT Talent's Time and Avoid Catastrophic Breach or Compliance Failure
              </p>
            </div>

            <div className="text-center p-6 rounded-xl bg-background/50 backdrop-blur-sm border border-primary/10 hover:border-primary/30 transition-all duration-300 hover:shadow-lg">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="h-6 w-6 text-primary" />
              </div>
              <h2 className="font-semibold mb-2 text-base sm:text-lg">Healthcare Positions</h2>
              <p className="text-sm text-muted-foreground">
                Reach Elusive Specialized Technicians, Assistants, and Physicians to Elevate Patient Care
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

HeroSection.displayName = "HeroSection";
