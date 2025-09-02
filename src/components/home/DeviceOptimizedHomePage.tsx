
import { memo } from 'react';
import { useDeviceType } from "@/hooks/use-mobile";

// Import all home page sections
import { OptimizedHeroSection } from "./OptimizedHeroSection";
import { MobileHeroSection } from "./MobileHeroSection";
import { AICapabilitiesSection } from "./AICapabilitiesSection";
import { IndustryStatsSection } from "./IndustryStatsSection";
import { InterviewProcessSection } from "./InterviewProcessSection";
import { CTASection } from "./CTASection";
import { VoiceSearchWidget } from "@/components/VoiceSearchWidget";
import MobileVoiceSearchWidget from "@/components/MobileVoiceSearchWidget";

interface DeviceOptimizedHomePageProps {
  className?: string;
}

export const DeviceOptimizedHomePage = memo(({ className }: DeviceOptimizedHomePageProps) => {
  const deviceType = useDeviceType();
  
  const renderHeroSection = () => {
    // Use OptimizedHeroSection for all device types as requested
    return <OptimizedHeroSection />;
  };

  const renderVoiceWidget = () => {
    return deviceType === 'mobile' ? <MobileVoiceSearchWidget /> : <VoiceSearchWidget />;
  };

  return (
    <div className={`min-h-screen ${className || ''}`}>
      {renderHeroSection()}
      <AICapabilitiesSection />
      <IndustryStatsSection />
      <InterviewProcessSection />
      <CTASection />
      {renderVoiceWidget()}
    </div>
  );
});

DeviceOptimizedHomePage.displayName = 'DeviceOptimizedHomePage';
