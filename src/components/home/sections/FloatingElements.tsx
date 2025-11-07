import { memo } from 'react';
import { FloatingCTA } from "@/components/home/FloatingCTA";
import { VoiceJobSearchWidget } from "@/components/voice/VoiceJobSearchWidget";

/**
 * Floating Elements
 * Persistent engagement tools that overlay content
 * - Floating CTA: Scroll-triggered action prompt
 * - Voice Widget: AI voice search interface
 */
export const FloatingElements = memo(() => {
  return (
    <>
      <FloatingCTA />
      <VoiceJobSearchWidget />
    </>
  );
});

FloatingElements.displayName = 'FloatingElements';
