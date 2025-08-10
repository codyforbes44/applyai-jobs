import Layout from "@/components/Layout";
import { useIsMobile } from "@/hooks/use-mobile";
import { HeroSection } from "@/components/home/HeroSection";
import { AICapabilitiesSection } from "@/components/home/AICapabilitiesSection";
import { IndustryStatsSection } from "@/components/home/IndustryStatsSection";
import { InterviewProcessSection } from "@/components/home/InterviewProcessSection";
import { CTASection } from "@/components/home/CTASection";
import { MobileHeroSection } from "@/components/home/MobileHeroSection";
import { MobileAICapabilitiesSection } from "@/components/home/MobileAICapabilitiesSection";
import { MobileIndustryStatsSection } from "@/components/home/MobileIndustryStatsSection";
import { MobileInterviewProcessSection } from "@/components/home/MobileInterviewProcessSection";
import { MobileCTASection } from "@/components/home/MobileCTASection";
import { VoiceSearchWidget } from "@/components/VoiceSearchWidget";
import MobileVoiceSearchWidget from "@/components/MobileVoiceSearchWidget";
import { SEO } from "@/components/SEO";

const Index = () => {
  const isMobile = useIsMobile();

  return (
    <Layout>
      <SEO 
        title="AI Apply - AI-Powered Interviews" 
        description="Revolutionizing hiring with AI-powered interviews and job matching." 
        structuredData={{
          '@type': 'Organization',
          name: 'AI Apply',
          url: typeof window !== 'undefined' ? window.location.origin : 'https://ai-apply.example',
          logo: '/ai-recruit-logo-square.png'
        }}
      />
      <div className="min-h-screen">
        {isMobile ? (
          <>
            <MobileHeroSection />
            <MobileAICapabilitiesSection />
            <MobileIndustryStatsSection />
            <MobileInterviewProcessSection />
            <MobileCTASection />
          </>
        ) : (
          <>
            <HeroSection />
            <AICapabilitiesSection />
            <IndustryStatsSection />
            <InterviewProcessSection />
            <CTASection />
          </>
        )}
        <VoiceSearchWidget />
        <MobileVoiceSearchWidget />
      </div>
    </Layout>
  );
};

export default Index;
