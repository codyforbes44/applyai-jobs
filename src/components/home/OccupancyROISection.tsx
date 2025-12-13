import { Calculator, Shield, Clock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const OccupancyROISection = () => {
  const benefits = [
    { 
      icon: Shield, 
      label: "Fraud Prevention",
      description: "Filter out fake applicants before they waste your time"
    },
    { 
      icon: Users, 
      label: "Quality Hires",
      description: "Skills-based assessment identifies genuinely qualified candidates"
    },
    { 
      icon: Clock, 
      label: "Faster Screening",
      description: "24/7 AI interviews remove scheduling bottlenecks"
    },
    { 
      icon: Calculator, 
      label: "Better Retention",
      description: "Verified candidates with real skills stay longer"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-primary/5 to-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">
            Hiring That{" "}
            <span className="bg-gradient-to-r from-primary to-success bg-clip-text text-transparent">
              Protects Your Investment
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Focus on <strong>quality over speed</strong> — verified candidates with real skills 
            reduce turnover and protect your hiring investment.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {benefits.map((benefit, idx) => {
            const Icon = benefit.icon;
            return (
              <Card key={idx} className="p-6 text-center hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <div className="font-semibold mb-2">{benefit.label}</div>
                <p className="text-sm text-muted-foreground">{benefit.description}</p>
              </Card>
            );
          })}
        </div>

        <div className="text-center">
          <Button size="lg" asChild>
            <a href="/employer-partnership">
              <Calculator className="mr-2 h-5 w-5" />
              Learn More
            </a>
          </Button>
          <p className="text-sm text-muted-foreground mt-4">
            See how fraud prevention and AI assessment can improve your hiring
          </p>
        </div>
      </div>
    </section>
  );
};
