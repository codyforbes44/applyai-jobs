import { memo } from 'react';
import { EmployerPartnershipBanner } from "@/components/home/EmployerPartnershipBanner";
import { FAQSection } from "@/components/home/FAQSection";
import { CTASection } from "@/components/home/CTASection";

/**
 * Conversion Sections
 * Bottom-of-funnel content focused on driving user action
 * - Employer Partnership: B2B conversion path
 * - FAQ: Address common objections
 * - CTA: Final conversion prompt
 */
export const ConversionSections = memo(() => {
  return (
    <>
      <EmployerPartnershipBanner />
      <FAQSection />
      <CTASection />
    </>
  );
});

ConversionSections.displayName = 'ConversionSections';
