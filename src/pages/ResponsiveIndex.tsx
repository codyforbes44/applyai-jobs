
import React, { memo } from 'react';
import Layout from "@/components/Layout";
import { useDeviceType } from "@/hooks/use-mobile";
import { SEO } from "@/components/SEO";
import { usePerformanceTracking } from "@/hooks/usePerformanceMonitoring";

// Home page components
import { HeroSection } from "@/components/home/HeroSection";
import { ValuePropositionSection } from "@/components/home/ValuePropositionSection";
import { SecurityFeaturesSection } from "@/components/home/SecurityFeaturesSection";
import { SocialProofSection } from "@/components/home/SocialProofSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { EnhancedAICapabilitiesSection } from "@/components/home/EnhancedAICapabilitiesSection";
import { InterviewProcessSection } from "@/components/home/InterviewProcessSection";
import { IndustryStatsSection } from "@/components/home/IndustryStatsSection";
import { PlatformCapabilitiesSection } from "@/components/home/PlatformCapabilitiesSection";
import { EmployerPartnershipBanner } from "@/components/home/EmployerPartnershipBanner";
import { FAQSection } from "@/components/home/FAQSection";
import { CTASection } from "@/components/home/CTASection";
import { FloatingCTA } from "@/components/home/FloatingCTA";
import { VoiceJobSearchWidget } from "@/components/voice/VoiceJobSearchWidget";
import { IndustriesSection } from "@/components/home/IndustriesSection";

const ResponsiveIndex = memo(() => {
  const deviceType = useDeviceType();
  const { recordCustomMetric } = usePerformanceTracking();

  React.useEffect(() => {
    recordCustomMetric('home_page_load', 1);
    recordCustomMetric(`${deviceType}_view`, 1);
  }, [recordCustomMetric, deviceType]);

  return (
    <Layout>
      <SEO 
        title="Apply AI - Secure AI Job Interviews with MFA & Fraud Protection" 
        description="Bank-level security with multi-factor authentication, background checks, and 6-layer fraud protection. The most secure AI hiring platform. Start your verified interview today."
        ogImage="/og-image-apply-ai-v3-security.png"
        structuredData={{
          '@type': 'Organization',
          name: 'Apply AI',
          url: 'https://applyai.jobs',
          logo: 'https://applyai.jobs/ai-recruit-logo-square.png',
          description: 'The most secure AI hiring platform with MFA verification and fraud protection',
          sameAs: [
            'https://www.linkedin.com/company/108142287',
            'https://x.com/applyai_jobs'
          ],
          contactPoint: {
            '@type': 'ContactPoint',
            email: 'support@aiapply.dev',
            contactType: 'Customer Support'
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: '4.9',
            reviewCount: '2847',
            bestRating: '5'
          }
        }}
      />
      
      <div className="min-h-screen">
        <HeroSection />
        <ValuePropositionSection />
        <SecurityFeaturesSection />
        <SocialProofSection />
        <IndustriesSection />
        <TestimonialsSection />
        <EnhancedAICapabilitiesSection />
        <IndustryStatsSection />
        <InterviewProcessSection />
        <PlatformCapabilitiesSection />
        <EmployerPartnershipBanner />
        <FAQSection />
        <CTASection />
        <FloatingCTA />
        <VoiceJobSearchWidget />
      </div>
    </Layout>
  );
});

ResponsiveIndex.displayName = 'ResponsiveIndex';

export default ResponsiveIndex;
