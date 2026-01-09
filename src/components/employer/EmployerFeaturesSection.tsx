import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, MessageSquare } from "lucide-react";
import { ResponsiveContainer, ResponsiveGrid } from "@/components/ui/responsive";

interface EmployerFeaturesSectionProps {
  onStartChat: () => void;
}

export default function EmployerFeaturesSection({ onStartChat }: EmployerFeaturesSectionProps) {
  const features = [
    "Priority job listing placement",
    "Access to AI-generated candidate insights",
    "Dedicated account management",
    "Custom integration support",
    "Analytics and hiring metrics",
    "Early access to new features"
  ];

  return (
    <section className="py-12 sm:py-16">
      <ResponsiveContainer maxWidth="xl" padding="md">
        <ResponsiveGrid cols={{ mobile: 1, desktop: 2 }} gap="lg" className="items-center">
          <div>
            <h3 className="text-2xl sm:text-3xl font-bold text-foreground mb-4 sm:mb-6">
              Comprehensive Partnership Benefits
            </h3>
            <p className="text-base sm:text-lg text-muted-foreground mb-6 sm:mb-8">
              As an Apply AI community partner, you'll gain access to exclusive features 
              and services designed to streamline your hiring process.
            </p>
            
            <div className="space-y-4">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">{feature}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="relative">
            <Card className="p-6 sm:p-8 bg-gradient-to-br from-primary/5 to-accent/10 border-primary/20">
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-xl sm:text-2xl">Partnership Benefits</CardTitle>
                <CardDescription className="text-base sm:text-lg">
                  Exclusive features and services to streamline your hiring process
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </ResponsiveGrid>
      </ResponsiveContainer>
    </section>
  );
}
