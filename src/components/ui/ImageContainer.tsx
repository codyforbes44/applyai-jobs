import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ImageContainerProps {
  children: ReactNode;
  aspectRatio?: string | number;
  className?: string;
  skeleton?: boolean;
}

/**
 * Image Container Component for CLS Prevention
 * Maintains aspect ratio and prevents layout shifts
 */
export function ImageContainer({
  children,
  aspectRatio = "16 / 9",
  className = "",
  skeleton = false
}: ImageContainerProps) {
  const aspectRatioStyle = typeof aspectRatio === 'number' 
    ? `${aspectRatio} / 1` 
    : aspectRatio;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden",
        skeleton && "animate-pulse bg-muted",
        className
      )}
      style={{ aspectRatio: aspectRatioStyle }}
    >
      {children}
    </div>
  );
}

// Preset aspect ratio components
export function AspectVideo({ children, className }: { children: ReactNode; className?: string }) {
  return <ImageContainer aspectRatio="16 / 9" className={className}>{children}</ImageContainer>;
}

export function AspectSquare({ children, className }: { children: ReactNode; className?: string }) {
  return <ImageContainer aspectRatio="1 / 1" className={className}>{children}</ImageContainer>;
}

export function AspectPortrait({ children, className }: { children: ReactNode; className?: string }) {
  return <ImageContainer aspectRatio="3 / 4" className={className}>{children}</ImageContainer>;
}

export function AspectLandscape({ children, className }: { children: ReactNode; className?: string }) {
  return <ImageContainer aspectRatio="4 / 3" className={className}>{children}</ImageContainer>;
}
