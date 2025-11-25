import { memo } from 'react';
import { Badge } from "@/components/ui/badge";
import { Play, MessageSquare, CheckCircle, Clock, Shield, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useHiringStats } from "@/hooks/useHiringStats";
import { useIsMobile, useIsTablet } from "@/hooks/use-mobile";

export const HeroSection = memo(() => {
  const { hiredThisMonth, loading } = useHiringStats();
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const isNonDesktop = isMobile || isTablet;

  const benefits = [
    { icon: Shield, text: "30% Fraud Reduction", color: "text-destructive" },
    { icon: TrendingUp, text: "6x ROI Per Hire", color: "text-success" },
    { icon: Clock, text: "8 Months Longer Tenure", color: "text-primary" },
    { icon: CheckCircle, text: "100% Verified", color: "text-success" }
  ];

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/20">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-12">
        <div className="text-center animate-fade-in">
          {/* Trust Badges */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-6">
            <Badge variant="destructive" className="px-4 py-2 text-sm">
              🛡️ 30% Fraud Reduction on Average
            </Badge>
            <Badge variant="outline" className="px-4 py-2 text-sm border-success/30 bg-success/5">
              💰 6x ROI Per Quality Hire
            </Badge>
            <Badge variant="secondary" className="px-4 py-2 text-sm">
              📈 8 Months Longer Tenure
            </Badge>
          </div>
          
          {/* Main Headline */}
          <h1 className={cn(
            "text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 leading-tight",
            "max-w-5xl mx-auto"
          )}>
            Stop Fraudulent Applicants.{" "}
            <span className="bg-gradient-to-r from-primary via-primary-hover to-success bg-clip-text text-transparent">
              Protect Your Earnings.
            </span>
          </h1>
          
          <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-8 leading-relaxed px-4">
            30% of applicants are fake or automated. Our 6-layer fraud prevention saves $2.5K per eliminated applicant.
            <br className="hidden sm:block" />
            Secure hiring that protects occupancy and reduces turnover.
          </p>
          
          {/* Benefits Grid - Mobile Optimized */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-4xl mx-auto mb-8 px-4">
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
            ✓ Focus on Occupancy, Not Speed • ✓ Always free for job seekers • ✓ 6-Layer Fraud Prevention
          </p>
          
          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto px-4">
            <div className="text-center p-6 rounded-xl bg-background/50 backdrop-blur-sm border border-success/20 hover:border-success/40 transition-all duration-300 hover:shadow-lg">
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="h-6 w-6 text-success" />
              </div>
              <h2 className="font-semibold mb-2 text-base sm:text-lg">Protect Earnings</h2>
              <p className="text-sm text-muted-foreground">Quality hires stay 8 months longer, reducing turnover costs</p>
            </div>
            
            <div className="text-center p-6 rounded-xl bg-background/50 backdrop-blur-sm border border-destructive/20 hover:border-destructive/40 transition-all duration-300 hover:shadow-lg">
              <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Shield className="h-6 w-6 text-destructive" />
              </div>
              <h2 className="font-semibold mb-2 text-base sm:text-lg">Eliminate Fraud</h2>
              <p className="text-sm text-muted-foreground">30% reduction in fraudulent applicants, $2.5K saved per fake</p>
            </div>
            
            <div className="text-center p-6 rounded-xl bg-background/50 backdrop-blur-sm border border-primary/10 hover:border-primary/30 transition-all duration-300 hover:shadow-lg">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="h-6 w-6 text-primary" />
              </div>
              <h2 className="font-semibold mb-2 text-base sm:text-lg">6x ROI</h2>
              <p className="text-sm text-muted-foreground">Better retention = higher occupancy = protected earnings</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

HeroSection.displayName = 'HeroSection';
