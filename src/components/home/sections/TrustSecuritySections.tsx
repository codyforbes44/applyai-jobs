import { memo } from 'react';
import { HeroSection } from "@/components/home/HeroSection";
import { SecurityFeaturesSection } from "@/components/home/SecurityFeaturesSection";
import { SocialProofSection } from "@/components/home/SocialProofSection";

/**
 * Trust & Security Sections
 * Above-the-fold content focused on building trust and credibility
 * - Hero: Main value proposition
 * - Security: Security features highlight
 * - Social Proof: Trust indicators and stats
 */
export const TrustSecuritySections = memo(() => {
  return (
    <>
      <HeroSection />
      <SecurityFeaturesSection />
      <SocialProofSection />
    </>
  );
});

TrustSecuritySections.displayName = 'TrustSecuritySections';
