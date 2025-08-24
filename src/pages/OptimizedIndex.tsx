import React, { memo } from 'react';
import Layout from "@/components/Layout";
import { OptimizedHeroSection } from "@/components/home/OptimizedHeroSection";
import { AICapabilitiesSection } from "@/components/home/AICapabilitiesSection";
import { InterviewProcessSection } from "@/components/home/InterviewProcessSection";
import { IndustryStatsSection } from "@/components/home/IndustryStatsSection";
import { CTASection } from "@/components/home/CTASection";
import { SEO } from "@/components/SEO";
import { usePerformanceTracking } from "@/hooks/usePerformanceMonitoring";

const OptimizedHomePage = memo(() => {
  const { recordCustomMetric } = usePerformanceTracking();

  React.useEffect(() => {
    recordCustomMetric('home_page_load', 1);
  }, [recordCustomMetric]);

  return (
    <Layout>
      <SEO 
        title="AI Apply - Revolutionary AI-Powered Job Interviews" 
        description="Skip traditional applications. Start instant AI voice interviews 24/7. Experience the future of hiring with real-time feedback and personalized job matching."
      />
      
      <OptimizedHeroSection />
      <AICapabilitiesSection />
      <InterviewProcessSection />
      <IndustryStatsSection />
      <CTASection />
    </Layout>
  );
});

OptimizedHomePage.displayName = 'OptimizedHomePage';

export default OptimizedHomePage;