import { MobileHeroSection } from "./MobileHeroSection";
import { AICapabilitiesSection } from "./AICapabilitiesSection";
import { IndustryStatsSection } from "./IndustryStatsSection";
import { InterviewProcessSection } from "./InterviewProcessSection";
import { CTASection } from "./CTASection";
import MobileVoiceSearchWidget from "@/components/MobileVoiceSearchWidget";
import UserTypeSelection from "@/components/onboarding/UserTypeSelection";

export const MobileHomePage = () => {
  return (
    <div className="min-h-screen">
      <MobileHeroSection />
      <UserTypeSelection />
      <AICapabilitiesSection />
      <IndustryStatsSection />
      <InterviewProcessSection />
      <CTASection />
      <MobileVoiceSearchWidget />
    </div>
  );
};