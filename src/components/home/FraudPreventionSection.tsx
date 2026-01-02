import { Shield, CheckCircle, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ResponsiveContainer, ResponsiveGrid, ResponsiveCard, ResponsiveText } from "@/components/ui/responsive-components";

export const FraudPreventionSection = () => {
  const fraudLayers = [
    {
      step: 1,
      name: "Light-Touch Registration",
      description: "Name, email, phone - no password barriers",
      icon: CheckCircle
    },
    {
      step: 2,
      name: "MFA Verification",
      description: "6-digit code confirms identity before interview",
      icon: Shield
    },
    {
      step: 3,
      name: "AI Voice Interview",
      description: "Anti-deepfake detection during conversation",
      icon: CheckCircle
    },
    {
      step: 4,
      name: "Behavioral Analysis",
      description: "Detect patterns: fast submissions, duplicate answers, call centers",
      icon: Shield
    },
    {
      step: 5,
      name: "Background & ID Verification",
      description: "Education, employment, identity confirmation",
      icon: CheckCircle
    },
    {
      step: 6,
      name: "Knowledge-Based Auth (KBA)",
      description: "Final verification with personal history questions",
      icon: Shield
    }
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <Badge variant="destructive" className="mb-4 text-xs sm:text-sm">
            <AlertTriangle className="h-3 w-3 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
            <span className="hidden sm:inline">Industry Challenge: Fraudulent applications waste screening time</span>
            <span className="sm:hidden">Fraud wastes screening time</span>
          </Badge>
          <ResponsiveText as="h2" size="3xl" weight="bold" className="mb-4">
            Multi-Layer{" "}
            <span className="bg-gradient-to-r from-destructive to-primary bg-clip-text text-transparent">
              Fraud Prevention
            </span>
          </ResponsiveText>
          <ResponsiveText size="lg" className="text-muted-foreground max-w-3xl mx-auto">
            Create a secure environment that filters out fraud while welcoming genuine candidates. 
            Each layer adds verification without blocking qualified applicants.
          </ResponsiveText>
        </div>

        <ResponsiveGrid cols={{ mobile: 1, tabletPortrait: 2, desktop: 3 }} gap="md" className="mb-8 sm:mb-12">
          {fraudLayers.map((layer) => {
            const Icon = layer.icon;
            return (
              <ResponsiveCard key={layer.step} className="relative">
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 w-7 h-7 sm:w-8 sm:h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-xs sm:text-sm font-bold text-primary">{layer.step}</span>
                </div>
                <Icon className="h-7 w-7 sm:h-8 sm:w-8 text-primary mb-3 sm:mb-4" />
                <h3 className="font-semibold mb-1.5 sm:mb-2 text-sm sm:text-base">{layer.name}</h3>
                <p className="text-xs sm:text-sm text-muted-foreground">{layer.description}</p>
              </ResponsiveCard>
            );
          })}
        </ResponsiveGrid>

        <div className="bg-primary/5 rounded-xl p-5 sm:p-8 border border-primary/20">
          <div className="text-center">
            <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Why Multi-Layer Security Matters</h3>
            <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
              Each verification step is designed to catch different types of fraud — from automated bots 
              to impersonation attempts — while keeping the process smooth for genuine candidates. 
              The result: less time wasted on unqualified applicants, more time with real talent.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
