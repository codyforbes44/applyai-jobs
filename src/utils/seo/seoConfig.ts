/**
 * Centralized SEO configuration
 * Site-wide defaults and constants
 */

export const SEO_CONFIG = {
  siteName: 'Apply AI',
  siteUrl: 'https://applyai.jobs',
  defaultTitle: 'Apply AI - Secure AI Job Interviews with MFA & Fraud Protection',
  defaultDescription: 'Bank-level security with multi-factor authentication, background checks, and 6-layer fraud protection. The most secure AI hiring platform.',
  defaultOgImage: '/og-image-apply-ai-v3-security.png',
  twitterHandle: '@applyai_jobs',
  locale: 'en_US',
  
  // Organization info for schema
  organization: {
    name: 'Apply AI',
    url: 'https://applyai.jobs',
    logo: 'https://applyai.jobs/ai-recruit-logo-square.png',
    description: 'The most secure AI hiring platform with MFA verification and fraud protection',
    foundingDate: '2024',
    sameAs: [
      'https://www.linkedin.com/company/108142287',
      'https://x.com/applyai_jobs'
    ],
    contactPoint: {
      email: 'support@aiapply.dev',
      contactType: 'Customer Support',
      availableLanguage: 'English'
    },
    address: {
      addressCountry: 'US'
    }
  },

  // Default keywords
  defaultKeywords: [
    'secure AI hiring',
    'MFA verification',
    'AI job interviews',
    'fraud protection',
    'background checks',
    'KBA authentication',
    'secure recruitment',
    'AI recruiting platform'
  ],

  // Priority calculation for sitemap
  pagePriority: {
    home: 1.0,
    jobs: 0.9,
    features: 0.8,
    pricing: 0.8,
    blog: 0.7,
    about: 0.6,
    other: 0.5
  },

  // Update frequency for sitemap
  changeFrequency: {
    home: 'daily',
    jobs: 'hourly',
    features: 'weekly',
    pricing: 'weekly',
    blog: 'daily',
    other: 'monthly'
  }
} as const;

export const buildCanonicalUrl = (path: string): string => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${SEO_CONFIG.siteUrl}${cleanPath}`;
};

export const buildOgImageUrl = (imagePath: string): string => {
  if (imagePath.startsWith('http')) return imagePath;
  const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return `${SEO_CONFIG.siteUrl}${cleanPath}`;
};
