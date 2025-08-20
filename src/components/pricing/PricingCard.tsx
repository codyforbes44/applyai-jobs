import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles } from "lucide-react";
import { PricingPlan } from "./pricingData";

interface PricingCardProps {
  plan: PricingPlan;
  isPopular?: boolean;
}

export const PricingCard = ({ plan, isPopular = false }: PricingCardProps) => {
  return (
    <Card className={`relative p-8 text-center space-y-6 transition-all duration-300 hover:shadow-lg ${
      isPopular 
        ? 'border-primary bg-gradient-to-b from-primary/5 to-transparent' 
        : 'hover:border-primary/20'
    }`}>
      {isPopular && (
        <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground">
          <Sparkles className="w-3 h-3 mr-1" />
          Most Popular
        </Badge>
      )}
      
      <div className="space-y-2">
        <h3 className="text-2xl font-bold text-foreground">{plan.name}</h3>
        <p className="text-muted-foreground">{plan.description}</p>
      </div>

      <div className="space-y-1">
        <div className="flex items-baseline justify-center">
          <span className="text-4xl font-bold text-foreground">${plan.price}</span>
          <span className="text-muted-foreground ml-1">/{plan.period}</span>
        </div>
        {plan.originalPrice && (
          <p className="text-sm text-muted-foreground">
            <span className="line-through">${plan.originalPrice}</span>
            <span className="text-success ml-2 font-medium">Save {Math.round((1 - plan.price / plan.originalPrice) * 100)}%</span>
          </p>
        )}
      </div>

      <Button 
        className={`w-full ${isPopular ? 'bg-primary hover:bg-primary-hover' : ''}`}
        variant={isPopular ? "default" : "outline"}
        size="lg"
      >
        {plan.ctaText}
      </Button>

      <div className="space-y-3 text-left">
        {plan.features.map((feature, index) => (
          <div key={index} className="flex items-start space-x-3">
            <Check className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
            <span className="text-sm text-muted-foreground">{feature}</span>
          </div>
        ))}
      </div>

      {plan.limitations && plan.limitations.length > 0 && (
        <div className="pt-4 border-t border-border/50">
          <p className="text-xs text-muted-foreground/70 text-left">
            {plan.limitations.join(" • ")}
          </p>
        </div>
      )}
    </Card>
  );
};