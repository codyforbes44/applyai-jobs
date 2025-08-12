import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, MessageSquare } from "lucide-react";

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
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h3 className="text-3xl font-bold text-foreground mb-6">
              Comprehensive Partnership Benefits
            </h3>
            <p className="text-lg text-muted-foreground mb-8">
              As an AI Apply community partner, you'll gain access to exclusive features 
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
            <Card className="p-8 bg-gradient-to-br from-primary/5 to-accent/10 border-primary/20">
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-2xl">Ready to Get Started?</CardTitle>
                <CardDescription className="text-lg">
                  Let's discuss how AI Apply can transform your hiring process
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Button 
                  size="lg" 
                  onClick={onStartChat}
                  className="w-full bg-gradient-to-r from-primary to-primary-hover hover:from-primary-hover hover:to-primary"
                >
                  <MessageSquare className="h-5 w-5 mr-2" />
                  Chat with Our Partnership Team
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}