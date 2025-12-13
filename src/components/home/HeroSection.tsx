import { memo } from "react";
import { Badge } from "@/components/ui/badge";
import { Shield, BadgeCheck, Bot, HardHat, Lock, Stethoscope } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile, useIsTablet } from "@/hooks/use-mobile";

export const HeroSection = memo(() => {
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();

  const benefits = [
    { icon: Shield, text: "Deepfake Defense", color: "text-destructive" },
    { icon: BadgeCheck, text: "Skills Validation", color: "text-primary" },
    { icon: Bot, text: "Fraud Detection", color: "text-success" },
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
              🛡️ Multi-Layer Fraud Prevention
            </Badge>
            <Badge variant="secondary" className="px-4 py-2 text-sm">
              🎤 AI-Powered Voice Interviews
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
              Hire Real Talent.
            </span>
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-8 leading-relaxed px-4">
            The FTC reports job scams have increased significantly. Hiring managers report that 
            a substantial portion of applications involve fake identities or impersonation. 
            Apply AI helps filter them out.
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
                <HardHat className="h-6 w-6 text-success" />
              </div>
              <h2 className="font-semibold mb-2 text-base sm:text-lg">Trade Positions</h2>
              <p className="text-sm text-muted-foreground">
                Verify licensing and safety experience for skilled trades without traditional resumes
              </p>
            </div>

            <div className="text-center p-6 rounded-xl bg-background/50 backdrop-blur-sm border border-destructive/20 hover:border-destructive/40 transition-all duration-300 hover:shadow-lg">
              <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Lock className="h-6 w-6 text-destructive" />
              </div>
              <h2 className="font-semibold mb-2 text-base sm:text-lg">Cyber Positions</h2>
              <p className="text-sm text-muted-foreground">
                Protect scarce IT talent time and reduce risk of security incidents from bad hires
              </p>
            </div>

            <div className="text-center p-6 rounded-xl bg-background/50 backdrop-blur-sm border border-primary/10 hover:border-primary/30 transition-all duration-300 hover:shadow-lg">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Stethoscope className="h-6 w-6 text-primary" />
              </div>
              <h2 className="font-semibold mb-2 text-base sm:text-lg">Healthcare Positions</h2>
              <p className="text-sm text-muted-foreground">
                Reach specialized technicians, assistants, and physicians with verified credentials
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

HeroSection.displayName = "HeroSection";
