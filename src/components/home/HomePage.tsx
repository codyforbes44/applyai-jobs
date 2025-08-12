import { useIsMobile } from "@/hooks/use-mobile";
import { HeroSection } from "./HeroSection";
import { AICapabilitiesSection } from "./AICapabilitiesSection";
import { IndustryStatsSection } from "./IndustryStatsSection";
import { InterviewProcessSection } from "./InterviewProcessSection";
import { CTASection } from "./CTASection";
import { MobileHeroSection } from "./MobileHeroSection";
import { MobileAICapabilitiesSection } from "./MobileAICapabilitiesSection";
import { MobileIndustryStatsSection } from "./MobileIndustryStatsSection";
import { MobileInterviewProcessSection } from "./MobileInterviewProcessSection";
import { MobileCTASection } from "./MobileCTASection";
import { VoiceSearchWidget } from "@/components/VoiceSearchWidget";
import MobileVoiceSearchWidget from "@/components/MobileVoiceSearchWidget";

export const HomePage = () => {
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen">
      {isMobile ? (
        <MobileLayout />
      ) : (
        <DesktopLayout />
      )}
      <VoiceSearchWidgets />
    </div>
  );
};

const DesktopLayout = () => (
  <>
    <HeroSection />
    <AICapabilitiesSection />
    <IndustryStatsSection />
    <InterviewProcessSection />
    <CTASection />
  </>
);

const MobileLayout = () => (
  <>
    <MobileHeroSection />
    <MobileAICapabilitiesSection />
    <MobileIndustryStatsSection />
    <MobileInterviewProcessSection />
    <MobileCTASection />
  </>
);

const VoiceSearchWidgets = () => (
  <>
    <VoiceSearchWidget />
    <MobileVoiceSearchWidget />
  </>
);