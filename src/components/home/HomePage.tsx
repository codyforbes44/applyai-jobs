import { HeroSection } from "./HeroSection";
import { AICapabilitiesSection } from "./AICapabilitiesSection";
import { IndustryStatsSection } from "./IndustryStatsSection";
import { InterviewProcessSection } from "./InterviewProcessSection";
import { CTASection } from "./CTASection";
import { VoiceSearchWidget } from "@/components/VoiceSearchWidget";
import MobileVoiceSearchWidget from "@/components/MobileVoiceSearchWidget";
import UserTypeSelection from "@/components/onboarding/UserTypeSelection";

export const HomePage = () => {
  return (
    <div className="min-h-screen">
      <HeroSection />
      <UserTypeSelection />
      <AICapabilitiesSection />
      <IndustryStatsSection />
      <InterviewProcessSection />
      <CTASection />
      <VoiceSearchWidget />
      <MobileVoiceSearchWidget />
    </div>
  );
};