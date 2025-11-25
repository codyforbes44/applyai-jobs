import { memo } from 'react';
import { OccupancyROISection } from "@/components/home/OccupancyROISection";
import { FraudPreventionSection } from "@/components/home/FraudPreventionSection";
import { IndustriesSection } from "@/components/home/IndustriesSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { EnhancedAICapabilitiesSection } from "@/components/home/EnhancedAICapabilitiesSection";
import { IndustryStatsSection } from "@/components/home/IndustryStatsSection";
import { InterviewProcessSection } from "@/components/home/InterviewProcessSection";
import { PlatformCapabilitiesSection } from "@/components/home/PlatformCapabilitiesSection";

/**
 * Content Sections
 * Educational content and feature showcase with business value first
 * - Occupancy ROI: Lead with earnings protection and retention value
 * - Fraud Prevention: 6-layer security as competitive advantage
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
      {/* NEW: Lead with business value */}
      <OccupancyROISection />
      <FraudPreventionSection />
      
      {/* Existing sections - reordered */}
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
