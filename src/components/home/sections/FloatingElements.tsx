import { memo } from 'react';
import { FloatingVoiceCTA } from "@/components/voice/FloatingVoiceCTA";

/**
 * Floating Elements
 * Persistent engagement tools that overlay content
 * - Floating CTA: Voice search interface that appears after scrolling
 */
export const FloatingElements = memo(() => {
  return <FloatingVoiceCTA scrollTrigger />;
});

FloatingElements.displayName = 'FloatingElements';
