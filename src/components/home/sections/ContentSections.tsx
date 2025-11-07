import { memo } from 'react';
import { IndustriesSection } from "@/components/home/IndustriesSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { EnhancedAICapabilitiesSection } from "@/components/home/EnhancedAICapabilitiesSection";
import { IndustryStatsSection } from "@/components/home/IndustryStatsSection";
import { InterviewProcessSection } from "@/components/home/InterviewProcessSection";
import { PlatformCapabilitiesSection } from "@/components/home/PlatformCapabilitiesSection";

/**
 * Content Sections
 * Educational content and feature showcase
 * - Industries: Industry-specific information
 * - Testimonials: User success stories
 * - AI Capabilities: Advanced AI features
 * - Industry Stats: Market data and statistics
 * - Interview Process: How interviews work
 * - Platform Capabilities: Full feature overview
 */
export const ContentSections = memo(() => {
  return (
    <>
      <IndustriesSection />
      <TestimonialsSection />
      <EnhancedAICapabilitiesSection />
      <IndustryStatsSection />
      <InterviewProcessSection />
      <PlatformCapabilitiesSection />
    </>
  );
});

ContentSections.displayName = 'ContentSections';
