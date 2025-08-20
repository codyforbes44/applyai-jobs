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
    name: "Free Starter",
    description: "Try our AI-powered recruitment platform",
    price: 0,
    period: "month",
    ctaText: "Start Free Trial",
    features: [
      "3 Voice AI interviews per month",
      "Basic job matching algorithm",
      "Standard interview preparation",
      "Email support (48hr response)",
      "Mobile app access",
      "Basic candidate insights"
    ],
    limitations: [
      "Limited to 3 interviews/month",
      "Basic features only",
      "No advanced analytics"
    ]
  },
  {
    id: "professional",
    name: "Professional",
    description: "For serious job seekers and hiring managers",
    price: 49,
    originalPrice: 69,
    period: "month",
    ctaText: "Upgrade to Professional",
    features: [
      "Unlimited Voice AI Interviews (ElevenLabs Powered)",
      "95% Accurate Job Matching with AI Analysis",
      "Advanced Interview Prep Modules",
      "Real-time Interview Analytics",
      "Priority Support (24hr response)",
      "Custom Interview Templates",
      "Integration with 20+ Job Boards",
      "AI Resume Optimization",
      "Mock Interview Sessions with Feedback",
      "Bias-Free Evaluation Reports"
    ]
  },
  {
    id: "premium",
    name: "Premium",
    description: "Power users with advanced recruitment needs",
    price: 89,
    originalPrice: 119,
    period: "month",
    ctaText: "Go Premium",
    features: [
      "Everything in Professional",
      "Cybersecurity Job Hub Specialization",
      "Advanced Analytics Dashboard",
      "Custom AI Training on Your Data",
      "White-label Interview Portal",
      "API Access & Webhook Integration",
      "Advanced Candidate Scoring",
      "Multi-language Interview Support",
      "Custom Branding & Themes",
      "Priority Phone Support"
    ]
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Complete recruitment transformation for organizations",
    price: 149,
    originalPrice: 199,
    period: "month",
    ctaText: "Contact Sales",
    features: [
      "Everything in Premium",
      "Unlimited Team Members",
      "Dedicated Success Manager",
      "Enterprise Security & Compliance",
      "Custom AI Model Training",
      "Advanced HRIS Integrations",
      "Custom Reporting & Analytics",
      "24/7 Phone & Chat Support",
      "SSO & LDAP Integration",
      "On-premise Deployment Option",
      "SLA Guarantees",
      "Custom Feature Development"
    ]
  }
];