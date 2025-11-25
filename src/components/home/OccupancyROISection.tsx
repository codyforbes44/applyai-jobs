import { Calculator, TrendingUp, Shield, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const OccupancyROISection = () => {
  const stats = [
    { 
      icon: TrendingUp, 
      value: "8 months", 
      label: "Longer Tenure",
      description: "Quality hires from verified interviews"
    },
    { 
      icon: Calculator, 
      value: "6x ROI", 
      label: "Per Quality Hire",
      description: "Earnings protected through retention"
    },
    { 
      icon: Shield, 
      value: "30%", 
      label: "Fraud Reduction",
      description: "Eliminate fake applicants automatically"
    },
    { 
      icon: Clock, 
      value: "15%", 
      label: "Less Overtime",
      description: "Better hires reduce turnover costs"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-primary/5 to-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">
            Hiring That{" "}
            <span className="bg-gradient-to-r from-primary to-success bg-clip-text text-transparent">
              Protects Your Earnings
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Stop focusing on speed of hire. Focus on <strong>occupancy</strong> - 
            better hires stay longer and cost less.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <Card key={idx} className="p-6 text-center hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
                <div className="font-semibold mb-2">{stat.label}</div>
                <p className="text-sm text-muted-foreground">{stat.description}</p>
              </Card>
            );
          })}
        </div>

        <div className="text-center">
          <Button size="lg" asChild>
            <a href="/employer-partnership#roi-calculator">
              <Calculator className="mr-2 h-5 w-5" />
              Calculate Your ROI
            </a>
          </Button>
          <p className="text-sm text-muted-foreground mt-4">
            See how much you can save with verified, quality hires
          </p>
        </div>
      </div>
    </section>
  );
};
