
import React, { memo } from 'react';
import Layout from "@/components/Layout";
import { useDeviceType } from "@/hooks/use-mobile";
import { SEO } from "@/components/SEO";
import { usePerformanceTracking } from "@/hooks/usePerformanceMonitoring";

// Device-specific home page components
import { OptimizedHeroSection } from "@/components/home/OptimizedHeroSection";
import { ValuePropositionSection } from "@/components/home/ValuePropositionSection";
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

const ResponsiveIndex = memo(() => {
  const deviceType = useDeviceType();
  const { recordCustomMetric } = usePerformanceTracking();

  React.useEffect(() => {
    recordCustomMetric('responsive_home_page_load', 1);
    recordCustomMetric(`${deviceType}_home_page_load`, 1);
  }, [recordCustomMetric, deviceType]);

  const isMobile = deviceType === 'mobile';
  const HeroComponent = OptimizedHeroSection;

  return (
    <Layout>
      <SEO 
        title="AI Apply - Revolutionary AI-Powered Job Interviews" 
        description="Skip traditional applications. Start instant AI voice interviews 24/7. Experience the future of hiring with real-time feedback and personalized job matching."
      />
      
      <div className={`min-h-screen ${deviceType === 'mobile' ? 'mobile-optimized' : ''}`}>
        <HeroComponent />
        <ValuePropositionSection />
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
