export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  interval: string;
  features: string[];
  limitations?: string[];
  cta: string;
  highlighted?: boolean;
  badge?: string;
  aiFeatures?: string[];
}

export const pricingPlans: PricingPlan[] = [
  {
    id: 'professional',
    name: 'Professional',
    description: 'Advanced AI features for serious job seekers',
    price: 199,
    originalPrice: 249,
    interval: 'month',
    features: [
      'Unlimited AI-powered applications',
      'Advanced interview preparation',
      'Premium job matching algorithm',
      'Voice interview practice',
      'AI resume optimization',
      'Priority support',
      'Career coaching insights'
    ],
    aiFeatures: [
      'OpenAI GPT-4 powered analysis',
      'ElevenLabs voice interviews',
      'Real-time AI feedback',
      'Personalized career coaching'
    ],
    cta: 'Start Professional',
    badge: 'Most Popular',
    highlighted: true
  },
  {
    id: 'premium',
    name: 'Premium',
    description: 'Complete AI recruitment solution',
    price: 399,
    originalPrice: 499,
    interval: 'month',
    features: [
      'Everything in Professional',
      'Advanced AI personality analysis',
      'Custom interview scenarios',
      'Industry-specific coaching',
      'Salary negotiation AI',
      'Dedicated success manager',
      'Priority job recommendations'
    ],
    aiFeatures: [
      'Anthropic Claude advanced reasoning',
      'Multi-model AI analysis',
      'Predictive career insights',
      'Advanced voice analytics',
      'Custom AI training'
    ],
    cta: 'Go Premium',
    badge: 'Best Value'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'Custom AI solutions for organizations',
    price: 799,
    interval: 'month',
    features: [
      'Everything in Premium',
      'White-label solution',
      'Custom AI model training',
      'Advanced analytics dashboard',
      'Team management tools',
      'API access',
      'Dedicated support team',
      'Custom integrations'
    ],
    aiFeatures: [
      'Custom AI model deployment',
      'Enterprise-grade security',
      'Advanced team analytics',
      'Bulk processing capabilities',
      'Custom voice models'
    ],
    cta: 'Contact Sales',
    badge: 'Enterprise Solution'
  }
];