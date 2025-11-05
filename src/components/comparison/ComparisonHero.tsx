import { Button } from "@/components/ui/button";
import { Shield, CheckCircle2, Lock, Award } from "lucide-react";
import { Link } from "react-router-dom";

export const ComparisonHero = () => {
  const scrollToComparison = () => {
    document.getElementById('comparison-table')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative py-20 px-4 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-background" />
      
      <div className="container mx-auto max-w-6xl relative z-10">
        <div className="text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">Security-First Platform</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
            The Only AI Hiring Platform
            <br />
            <span className="text-primary">Built for Security-First Employers</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
            While others bolt on security features, we built our entire platform around fraud prevention. 
            Compare us to traditional ATS and see the difference.
          </p>
          
          <div className="flex flex-wrap items-center justify-center gap-6 pt-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">SOC 2 Type II</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">GDPR & CCPA</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">ISO 27001</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">Zero Fraud Cases</span>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button size="lg" onClick={scrollToComparison}>
              See Full Comparison
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/employer-partnership">Get Demo</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
