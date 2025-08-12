import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface MobileNavigationProps {
  children: React.ReactNode;
  trigger?: React.ReactNode;
  className?: string;
  side?: "left" | "right" | "top" | "bottom";
}

export function MobileNavigation({ 
  children, 
  trigger,
  className,
  side = "left"
}: MobileNavigationProps) {
  const [isOpen, setIsOpen] = useState(false);

  const defaultTrigger = (
    <Button
      variant="outline"
      size="icon"
      className="md:hidden"
      onClick={() => setIsOpen(true)}
    >
      <Menu className="h-4 w-4" />
      <span className="sr-only">Toggle menu</span>
    </Button>
  );

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        {trigger || defaultTrigger}
      </SheetTrigger>
      <SheetContent side={side} className={cn("w-80 p-0", className)}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b">
            <span className="font-semibold">Menu</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex-1 overflow-auto p-4">
            {children}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

interface ResponsiveNavigationProps {
  children: React.ReactNode;
  mobileContent?: React.ReactNode;
  className?: string;
  breakpoint?: 'sm' | 'md' | 'lg' | 'xl';
}

export function ResponsiveNavigation({ 
  children, 
  mobileContent,
  className,
  breakpoint = 'md'
}: ResponsiveNavigationProps) {
  const breakpointClasses = {
    sm: 'sm:block',
    md: 'md:block',
    lg: 'lg:block',
    xl: 'xl:block'
  };

  const hiddenClasses = {
    sm: 'sm:hidden',
    md: 'md:hidden',
    lg: 'lg:hidden',
    xl: 'xl:hidden'
  };

  return (
    <>
      {/* Desktop Navigation */}
      <nav className={cn(`hidden ${breakpointClasses[breakpoint]}`, className)}>
        {children}
      </nav>

      {/* Mobile Navigation */}
      <div className={cn(`block ${hiddenClasses[breakpoint]}`)}>
        <MobileNavigation>
          {mobileContent || children}
        </MobileNavigation>
      </div>
    </>
  );
}

interface TouchFriendlyProps {
  children: React.ReactNode;
  className?: string;
  minTouchTarget?: boolean;
  hapticFeedback?: boolean;
}

export function TouchFriendly({ 
  children, 
  className,
  minTouchTarget = true,
  hapticFeedback = true
}: TouchFriendlyProps) {
  const handleTouchStart = () => {
    if (hapticFeedback && 'vibrate' in navigator) {
      navigator.vibrate(1);
    }
  };

  return (
    <div 
      className={cn(
        'touch-manipulation',
        minTouchTarget && 'min-h-[44px] min-w-[44px]',
        'active:scale-95 transition-transform duration-100',
        className
      )}
      onTouchStart={handleTouchStart}
    >
      {children}
    </div>
  );
}

interface SwipeableProps {
  children: React.ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  threshold?: number;
  className?: string;
}

export function Swipeable({ 
  children, 
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  threshold = 50,
  className
}: SwipeableProps) {
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    setTouchStart({ x: touch.clientX, y: touch.clientY });
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart) return;

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;

    const absDeltaX = Math.abs(deltaX);
    const absDeltaY = Math.abs(deltaY);

    if (absDeltaX > threshold && absDeltaX > absDeltaY) {
      if (deltaX > 0 && onSwipeRight) {
        onSwipeRight();
      } else if (deltaX < 0 && onSwipeLeft) {
        onSwipeLeft();
      }
    } else if (absDeltaY > threshold && absDeltaY > absDeltaX) {
      if (deltaY > 0 && onSwipeDown) {
        onSwipeDown();
      } else if (deltaY < 0 && onSwipeUp) {
        onSwipeUp();
      }
    }

    setTouchStart(null);
  };

  return (
    <div
      className={cn('touch-pan-x touch-pan-y', className)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {children}
    </div>
  );
}