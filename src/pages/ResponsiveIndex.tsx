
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
        title="Apply AI - Secure AI Job Interviews with MFA Verification" 
        description="Bank-level security with multi-factor authentication, background checks, and fraud protection. The most secure AI hiring platform. Start your verified interview today."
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
