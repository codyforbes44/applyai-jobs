import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Star, Brain, Mic } from "lucide-react";

export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number | null;
  originalPrice?: number;
  interval: string;
  features: string[];
  limitations?: string[];
  cta: string;
  highlighted?: boolean;
  badge?: string;
  aiFeatures?: string[];
  stripeUrl?: string;
  isContact?: boolean;
}

interface PricingCardProps {
  plan: PricingPlan;
  isPopular?: boolean;
}

export const PricingCard = ({ plan, isPopular = false }: PricingCardProps) => {
  const savings = plan.originalPrice ? plan.originalPrice - plan.price : 0;
  const savingsPercent = plan.originalPrice ? Math.round((savings / plan.originalPrice) * 100) : 0;

  return (
    <Card className={`relative overflow-hidden transition-all duration-300 hover:shadow-lg ${
      isPopular ? 'border-primary shadow-lg scale-105' : 'hover:border-primary/50'
    }`}>
      {isPopular && (
        <div className="absolute top-0 left-0 right-0">
          <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground text-center py-2 px-4">
            <div className="flex items-center justify-center gap-1">
              <Star className="h-4 w-4" />
              <span className="font-medium">Most Popular</span>
            </div>
          </div>
        </div>
      )}
      
      <CardHeader className={`text-center ${isPopular ? 'pt-16' : 'pt-6'}`}>
        <div className="space-y-2">
          <h3 className="text-2xl font-bold">{plan.name}</h3>
          <p className="text-muted-foreground">{plan.description}</p>
          
          {plan.badge && (
            <Badge variant="secondary" className="mx-auto">
              {plan.badge}
            </Badge>
          )}
        </div>
        
        <div className="space-y-2">
          {plan.isContact ? (
            <div className="flex items-center justify-center">
              <span className="text-3xl font-bold">Contact Sales</span>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center gap-2">
                <span className="text-4xl font-bold">${plan.price}</span>
                <span className="text-muted-foreground">/{plan.interval}</span>
              </div>
              
              {plan.originalPrice && (
                <div className="flex items-center justify-center gap-2">
                  <span className="text-lg line-through text-muted-foreground">
                    ${plan.originalPrice}
                  </span>
                  <Badge variant="destructive">
                    Save {savingsPercent}%
                  </Badge>
                </div>
              )}
            </>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <Button 
          className="w-full" 
          variant={isPopular ? "default" : "outline"}
          size="lg"
          onClick={() => {
            if (plan.stripeUrl) {
              window.location.href = plan.stripeUrl;
            }
          }}
          asChild={!plan.stripeUrl}
        >
          {plan.stripeUrl ? (
            plan.cta
          ) : (
            <a href="mailto:sales@applyai.com">{plan.cta}</a>
          )}
        </Button>
        
        {plan.aiFeatures && plan.aiFeatures.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-semibold text-sm flex items-center gap-1">
              <Brain className="h-4 w-4 text-primary" />
              AI Features
            </h4>
            <ul className="space-y-2">
              {plan.aiFeatures.map((feature, index) => (
                <li key={index} className="flex items-start gap-2">
                  <div className="p-1 bg-primary/10 rounded-full mt-0.5">
                    <Mic className="h-3 w-3 text-primary" />
                  </div>
                  <span className="text-sm">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        
        <div className="space-y-3">
          <h4 className="font-semibold text-sm">Features included:</h4>
          <ul className="space-y-2">
            {plan.features.map((feature, index) => (
              <li key={index} className="flex items-start gap-2">
                <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
        
        {plan.limitations && plan.limitations.length > 0 && (
          <div className="border-t pt-4">
            <h4 className="font-semibold text-sm text-muted-foreground mb-2">Limitations:</h4>
            <ul className="space-y-1">
              {plan.limitations.map((limitation, index) => (
                <li key={index} className="text-xs text-muted-foreground">
                  • {limitation}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};