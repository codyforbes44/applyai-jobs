import { Shield, CheckCircle, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <Badge variant="destructive" className="mb-4">
            <AlertTriangle className="h-4 w-4 mr-2" />
            Industry Problem: 30% of applicants are fraudulent or automated
          </Badge>
          <h2 className="text-4xl font-bold mb-4">
            The{" "}
            <span className="bg-gradient-to-r from-destructive to-primary bg-clip-text text-transparent">
              Productive Friction Button
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Create a secure environment that filters out fraud while welcoming genuine candidates. 
            This is your competitive advantage.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {fraudLayers.map((layer) => {
            const Icon = layer.icon;
            return (
              <Card key={layer.step} className="p-6 relative">
                <div className="absolute top-4 right-4 w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-primary">{layer.step}</span>
                </div>
                <Icon className="h-8 w-8 text-primary mb-4" />
                <h3 className="font-semibold mb-2">{layer.name}</h3>
                <p className="text-sm text-muted-foreground">{layer.description}</p>
              </Card>
            );
          })}
        </div>

        <div className="bg-success/5 rounded-xl p-8 border border-success/20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-success mb-2">100%</div>
              <div className="text-sm text-muted-foreground">Prevention Rate</div>
              <p className="text-xs text-muted-foreground mt-2">
                Against confirmed fraud attempts
              </p>
            </div>
            <div>
              <div className="text-4xl font-bold text-success mb-2">$2.5K</div>
              <div className="text-sm text-muted-foreground">Avg. Savings</div>
              <p className="text-xs text-muted-foreground mt-2">
                Per eliminated fraudulent applicant
              </p>
            </div>
            <div>
              <div className="text-4xl font-bold text-success mb-2">12 hrs</div>
              <div className="text-sm text-muted-foreground">Time Saved</div>
              <p className="text-xs text-muted-foreground mt-2">
                Per week on screening fake applicants
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
