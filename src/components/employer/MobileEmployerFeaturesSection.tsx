import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, MessageSquare } from "lucide-react";

interface MobileEmployerFeaturesSectionProps {
  onStartChat: () => void;
}

export const MobileEmployerFeaturesSection = ({ onStartChat }: MobileEmployerFeaturesSectionProps) => {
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
      <div className="px-4">
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-foreground mb-4">
            Comprehensive Partnership Benefits
          </h3>
          <p className="text-base text-muted-foreground mb-6">
            As an AI Apply community partner, you'll gain access to exclusive features 
            and services designed to streamline your hiring process.
          </p>
          
          <div className="space-y-3 mb-8">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center space-x-3">
                <CheckCircle className="h-4 w-4 text-primary flex-shrink-0" />
                <span className="text-foreground text-sm">{feature}</span>
              </div>
            ))}
          </div>
        </div>
        
        <Card className="p-6 bg-gradient-to-br from-primary/5 to-accent/10 border-primary/20">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-xl">Ready to Get Started?</CardTitle>
            <CardDescription className="text-base">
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
    </section>
  );
};