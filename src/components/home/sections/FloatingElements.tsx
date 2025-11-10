import { memo } from 'react';
import { FloatingCTA } from "@/components/voice/FloatingCTA";

/**
 * Floating Elements
 * Persistent engagement tools that overlay content
 * - Floating CTA: Voice search interface that appears after scrolling
 */
export const FloatingElements = memo(() => {
  return <FloatingCTA scrollTrigger />;
});

FloatingElements.displayName = 'FloatingElements';
