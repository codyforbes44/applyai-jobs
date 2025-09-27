
import React, { memo } from 'react';
import Layout from "@/components/Layout";
import { useDeviceType } from "@/hooks/use-mobile";
import { SEO } from "@/components/SEO";
import { usePerformanceTracking } from "@/hooks/usePerformanceMonitoring";

// Device-specific home page components
import { OptimizedHeroSection } from "@/components/home/OptimizedHeroSection";
import { MobileHeroSection } from "@/components/home/MobileHeroSection";
import { AICapabilitiesSection } from "@/components/home/AICapabilitiesSection";
import { InterviewProcessSection } from "@/components/home/InterviewProcessSection";
import { IndustryStatsSection } from "@/components/home/IndustryStatsSection";
import { CTASection } from "@/components/home/CTASection";
import { VoiceSearchWidget } from "@/components/VoiceSearchWidget";
import { PublicVoiceWidget } from "@/components/PublicVoiceWidget";
import MobileVoiceSearchWidget from "@/components/MobileVoiceSearchWidget";

const ResponsiveIndex = memo(() => {
  const deviceType = useDeviceType();
  const { recordCustomMetric } = usePerformanceTracking();

  React.useEffect(() => {
    recordCustomMetric('responsive_home_page_load', 1);
    recordCustomMetric(`${deviceType}_home_page_load`, 1);
  }, [recordCustomMetric, deviceType]);

  const isMobile = deviceType === 'mobile';
  // Use OptimizedHeroSection for all device types as requested
  const HeroComponent = OptimizedHeroSection;
  const VoiceWidget = isMobile ? MobileVoiceSearchWidget : PublicVoiceWidget;

  return (
    <Layout>
      <SEO 
        title="AI Apply - Revolutionary AI-Powered Job Interviews" 
        description="Skip traditional applications. Start instant AI voice interviews 24/7. Experience the future of hiring with real-time feedback and personalized job matching."
      />
      
      <div className={`min-h-screen ${deviceType === 'mobile' ? 'mobile-optimized' : ''}`}>
        <HeroComponent />
        <AICapabilitiesSection />
        <IndustryStatsSection />
        <InterviewProcessSection />
        <CTASection />
        <VoiceWidget />
      </div>
    </Layout>
  );
});

ResponsiveIndex.displayName = 'ResponsiveIndex';

export default ResponsiveIndex;
