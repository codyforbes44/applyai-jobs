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

export const pricingPlans: PricingPlan[] = [
  {
    id: 'professional',
    name: 'Professional',
    description: 'Essential tools for growing businesses',
    price: 199,
    originalPrice: 249,
    interval: 'month',
    stripeUrl: 'https://buy.stripe.com/eVqaEQbTU2IBdvQ2BkaAw03',
    features: [
      '10 active job postings',
      'AI-powered candidate screening',
      'Basic applicant tracking',
      'Email support',
      'Standard job matching',
      'Application management',
      'Basic analytics dashboard'
    ],
    aiFeatures: [
      'AI candidate scoring',
      'Automated initial screening',
      'Basic job optimization',
      'Standard matching algorithm'
    ],
    cta: 'Start Professional',
    badge: 'Most Popular',
    highlighted: true
  },
  {
    id: 'premium',
    name: 'Premium',
    description: 'Advanced recruitment with AI interviews',
    price: 399,
    originalPrice: 499,
    interval: 'month',
    stripeUrl: 'https://buy.stripe.com/5kQaEQcXYbf71N85NwaAw04',
    features: [
      'Everything in Professional',
      '25 active job postings',
      'AI voice interview screening',
      'Advanced candidate analytics',
      'Custom screening questions',
      'Priority support',
      'Team collaboration tools',
      'Advanced reporting'
    ],
    aiFeatures: [
      'ElevenLabs voice interviews',
      'Advanced AI candidate analysis',
      'Predictive hiring insights',
      'Custom screening workflows',
      'Multi-model AI assessment'
    ],
    cta: 'Go Premium',
    badge: 'Best Value'
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'Complete hiring solution for large organizations',
    price: null,
    interval: 'month',
    isContact: true,
    features: [
      'Everything in Premium',
      'Unlimited job postings',
      'White-label solution',
      'Custom AI model training',
      'Advanced team management',
      'API access',
      'Dedicated success manager',
      'Custom integrations',
      'Advanced security features'
    ],
    aiFeatures: [
      'Custom AI model deployment',
      'Enterprise-grade security',
      'Bulk candidate processing',
      'Advanced team analytics',
      'Custom voice interview models'
    ],
    cta: 'Contact Sales',
    badge: 'Enterprise Solution'
  }
];