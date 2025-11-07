export const homeSectionConfig = {
  trustSecurity: {
    priority: 'high',
    loading: 'eager',
    sections: ['hero', 'valueProposition', 'security', 'socialProof']
  },
  content: {
    priority: 'medium',
    loading: 'lazy',
    sections: ['industries', 'testimonials', 'aiCapabilities', 'industryStats', 'interviewProcess', 'platformCapabilities']
  },
  conversion: {
    priority: 'medium',
    loading: 'lazy',
    sections: ['employerPartnership', 'faq', 'cta']
  },
  floating: {
    priority: 'low',
    loading: 'eager',
    sections: ['floatingCta', 'voiceWidget']
  }
} as const;
