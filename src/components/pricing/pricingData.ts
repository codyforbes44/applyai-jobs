export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  period: string;
  ctaText: string;
  features: string[];
  limitations?: string[];
}

export const pricingPlans: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Perfect for individuals getting started",
    price: 0,
    period: "month",
    ctaText: "Get Started Free",
    features: [
      "5 AI interviews per month",
      "Basic job matching",
      "Standard interview prep",
      "Email support",
      "Mobile access",
      "Basic analytics"
    ],
    limitations: [
      "Limited to 5 interviews/month",
      "Basic features only"
    ]
  },
  {
    id: "professional",
    name: "Professional",
    description: "Best for professionals and small teams",
    price: 29,
    originalPrice: 39,
    period: "month",
    ctaText: "Start Professional",
    features: [
      "Unlimited AI interviews",
      "Advanced job matching with 95% accuracy",
      "Premium interview prep modules",
      "Priority support",
      "Advanced analytics & insights",
      "Custom interview templates",
      "Integration with popular job boards",
      "Resume optimization tools",
      "Mock interview sessions"
    ]
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For large teams and organizations",
    price: 99,
    originalPrice: 129,
    period: "month",
    ctaText: "Contact Sales",
    features: [
      "Everything in Professional",
      "Unlimited team members",
      "Custom AI training",
      "White-label solution",
      "Dedicated account manager",
      "Advanced security & compliance",
      "Custom integrations",
      "24/7 phone support",
      "Custom reporting & analytics",
      "API access",
      "SSO & LDAP support"
    ]
  }
];