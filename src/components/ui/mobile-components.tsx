
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useDeviceType } from "@/hooks/use-mobile";
import { ReactNode, useState } from "react";

interface ResponsiveNavigationProps {
  children: ReactNode;
  mobileContent: ReactNode;
  breakpoint?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export function ResponsiveNavigation({ 
  children, 
  mobileContent, 
  breakpoint = "md",
  className 
}: ResponsiveNavigationProps) {
  const deviceType = useDeviceType();
  
  const breakpointClasses = {
    sm: "sm:block",
    md: "md:block", 
    lg: "lg:block",
    xl: "xl:block"
  };

  const hiddenClasses = {
    sm: "sm:hidden",
    md: "md:hidden",
    lg: "lg:hidden", 
    xl: "xl:hidden"
  };

  return (
    <>
      {/* Desktop/Tablet view */}
      <div className={cn(`hidden ${breakpointClasses[breakpoint]}`, className)}>
        {children}
      </div>
      
      {/* Mobile/Small tablet view */}
      <div className={cn(`block ${hiddenClasses[breakpoint]}`, className)}>
        {mobileContent}
      </div>
    </>
  );
}

interface TouchFriendlyProps {
  children: ReactNode;
  className?: string;
  minTouchTarget?: boolean;
}

export function TouchFriendly({ 
  children, 
  className, 
  minTouchTarget = true 
}: TouchFriendlyProps) {
  const deviceType = useDeviceType();
  
  return (
    <div className={cn(
      'select-none touch-manipulation',
      minTouchTarget && (deviceType === 'mobile' || deviceType === 'tabletPortrait') && 'min-h-[44px] min-w-[44px] flex items-center justify-center',
      className
    )}>
      {children}
    </div>
  );
}

interface SwipeableProps {
  children: ReactNode;
  className?: string;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
}

export function Swipeable({ 
  children, 
  className,
  onSwipeLeft,
  onSwipeRight
}: SwipeableProps) {
  return (
    <div className={cn('touch-pan-y', className)}>
      {children}
    </div>
  );
}

interface AdaptiveGridProps {
  children: ReactNode;
  className?: string;
  itemMinWidth?: string;
  gap?: 'sm' | 'md' | 'lg';
}

export function AdaptiveGrid({ 
  children, 
  className, 
  itemMinWidth = "280px",
  gap = 'md'
}: AdaptiveGridProps) {
  const gapClasses = {
    sm: 'gap-4',
    md: 'gap-6', 
    lg: 'gap-8'
  };

  return (
    <div 
      className={cn(
        'grid auto-fit-grid',
        gapClasses[gap],
        className
      )}
      style={{
        gridTemplateColumns: `repeat(auto-fit, minmax(${itemMinWidth}, 1fr))`
      }}
    >
      {children}
    </div>
  );
}

interface DeviceOptimizedCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

export function DeviceOptimizedCard({ 
  children, 
  className, 
  interactive = false 
}: DeviceOptimizedCardProps) {
  const deviceType = useDeviceType();
  
  return (
    <div className={cn(
      'rounded-lg border bg-card text-card-foreground shadow-sm transition-all duration-200',
      deviceType === 'mobile' && 'p-4',
      deviceType === 'tabletPortrait' && 'p-5',
      deviceType === 'tabletLandscape' && 'p-6',
      deviceType === 'desktop' && 'p-6',
      interactive && 'cursor-pointer hover:shadow-md active:scale-[0.98]',
      interactive && deviceType === 'mobile' && 'active:shadow-lg',
      className
    )}>
      {children}
    </div>
  );
}

interface OrientationAwareLayoutProps {
  children: ReactNode;
  portraitLayout?: ReactNode;
  landscapeLayout?: ReactNode;
  className?: string;
}

export function OrientationAwareLayout({ 
  children,
  portraitLayout,
  landscapeLayout,
  className 
}: OrientationAwareLayoutProps) {
  return (
    <div className={cn(className)}>
      {/* Default layout */}
      <div className="block portrait:hidden landscape:hidden">
        {children}
      </div>
      
      {/* Portrait specific layout */}
      {portraitLayout && (
        <div className="hidden portrait:block">
          {portraitLayout}
        </div>
      )}
      
      {/* Landscape specific layout */}}
      {landscapeLayout && (
        <div className="hidden landscape:block">
          {landscapeLayout}
        </div>
      )}
    </div>
  );
}
