
import React, { memo } from 'react';
import Layout from "@/components/Layout";
import { useDeviceType } from "@/hooks/use-mobile";
import { SEO } from "@/components/SEO";
import { usePerformanceTracking } from "@/hooks/usePerformanceMonitoring";

// Home page components
import { HeroSection } from "@/components/home/HeroSection";
import { ValuePropositionSection } from "@/components/home/ValuePropositionSection";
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
        title="Apply AI - Find Your Next Career with AI-Powered Interviews" 
        description="Skip traditional applications. Start instant AI voice interviews 24/7. Get real-time feedback and connect with top employers faster through AI-powered matching."
      />
      
      <div className="min-h-screen">
        <HeroSection />
        <ValuePropositionSection />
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
