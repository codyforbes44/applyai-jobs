import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, TrendingUp, Shield, Zap } from "lucide-react";

interface PricingTier {
  name: string;
  positionRange: string;
  baseSalaryExample: number;
  annualFeeExample: number;
  discount: number;
  features: string[];
  recommended?: boolean;
}

const pricingTiers: PricingTier[] = [
  {
    name: "Starter",
    positionRange: "1-2 positions",
    baseSalaryExample: 100000,
    annualFeeExample: 130000,
    discount: 0,
    features: [
      "AI-powered interview system",
      "Multi-factor authentication",
      "Background check integration",
      "Fraud detection & prevention",
      "Real-time applicant screening",
      "Email & phone support"
    ]
  },
  {
    name: "Growth",
    positionRange: "3-5 positions",
    baseSalaryExample: 100000,
    annualFeeExample: 123500,
    discount: 5,
    recommended: true,
    features: [
      "Everything in Starter, plus:",
      "5% volume discount",
      "Priority support",
      "Custom interview questions",
      "Advanced analytics dashboard",
      "ATS integration",
      "Dedicated account manager"
    ]
  },
  {
    name: "Enterprise",
    positionRange: "5+ positions",
    baseSalaryExample: 100000,
    annualFeeExample: 117000,
    discount: 10,
    features: [
      "Everything in Growth, plus:",
      "10% volume discount",
      "White-label options",
      "Custom branding",
      "API access",
      "SLA guarantee",
      "24/7 priority support",
      "Quarterly business reviews"
    ]
  }
];

export const PositionBasedPricing = () => {
  const calculateFee = (baseSalary: number, discount: number) => {
    const baseWithOverhead = baseSalary * 1.30;
    const discountAmount = baseWithOverhead * (discount / 100);
    return baseWithOverhead - discountAmount;
  };

  return (
    <section className="py-12 sm:py-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <Badge variant="secondary" className="mb-4">
            <TrendingUp className="h-4 w-4 mr-2" />
            Position-Based Pricing
          </Badge>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-base sm:text-lg lg:text-xl text-muted-foreground max-w-3xl mx-auto">
            Pay per position annually. Includes 30% overhead calculation for true cost visibility.
            Maximum 5 positions per contract ensures commitment and quality.
          </p>
        </div>

        {/* Pricing Formula */}
        <Card className="mb-12 bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-primary" />
              Pricing Formula
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-3xl font-bold mb-2">
                Annual Salary × 1.30 = Annual Fee
              </div>
              <p className="text-muted-foreground">
                Example: $100,000 position salary → $130,000 annual fee (includes 30% overhead)
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Pricing Tiers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-8 sm:mb-12">
          {pricingTiers.map((tier) => (
            <Card 
              key={tier.name}
              className={`relative ${
                tier.recommended 
                  ? 'border-primary shadow-xl scale-105' 
                  : 'border-border'
              }`}
            >
              {tier.recommended && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Zap className="h-3 w-3 mr-1" />
                  Most Popular
                </Badge>
              )}
              
              <CardHeader>
                <CardTitle className="text-2xl">{tier.name}</CardTitle>
                <CardDescription className="text-lg font-medium">
                  {tier.positionRange}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Pricing Example */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Base Salary Example:</span>
                    <span>${tier.baseSalaryExample.toLocaleString()}</span>
                  </div>
                  {tier.discount > 0 && (
                    <div className="flex justify-between text-sm text-success">
                      <span>Volume Discount:</span>
                      <span>-{tier.discount}%</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-2 border-t">
                    <span className="font-semibold">Annual Fee per Position:</span>
                    <span className="text-2xl font-bold text-primary">
                      ${calculateFee(tier.baseSalaryExample, tier.discount).toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Features */}
                <div className="space-y-3">
                  {tier.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-success shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button 
                  className="w-full min-h-[44px]" 
                  variant={tier.recommended ? "default" : "outline"}
                  size="lg"
                >
                  Get Started
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Contract Terms</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>• Annual commitment required</p>
              <p>• Maximum 5 positions per contract</p>
              <p>• Auto-renewal with 90-day notice</p>
              <p>• Pay per position, not per applicant</p>
              <p>• Unlimited interviews per position</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>What's Included</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>• AI-powered interview platform</p>
              <p>• MFA & security verification</p>
              <p>• Fraud detection system</p>
              <p>• Background check coordination</p>
              <p>• Application tracking & analytics</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};
