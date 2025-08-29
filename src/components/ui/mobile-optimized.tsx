
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useIsMobile } from "@/hooks/use-mobile";

interface MobileOptimizedButtonProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  fullWidth?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

export function MobileOptimizedButton({ 
  children, 
  className, 
  fullWidth = false,
  ...props 
}: MobileOptimizedButtonProps) {
  const isMobile = useIsMobile();
  
  return (
    <Button
      className={cn(
        'transition-all duration-200',
        isMobile && 'min-h-[44px] text-base font-medium', // iOS/Android touch target
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {children}
    </Button>
  );
}

interface MobileOptimizedCardProps {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  onClick?: () => void;
}

export function MobileOptimizedCard({ 
  children, 
  className, 
  interactive = false,
  onClick 
}: MobileOptimizedCardProps) {
  const isMobile = useIsMobile();
  
  return (
    <Card
      className={cn(
        'transition-all duration-200',
        interactive && 'cursor-pointer active:scale-[0.98]',
        isMobile && 'shadow-sm border-border/50',
        interactive && isMobile && 'active:shadow-md',
        className
      )}
      onClick={onClick}
    >
      {children}
    </Card>
  );
}

interface SwipeIndicatorProps {
  className?: string;
}

export function SwipeIndicator({ className }: SwipeIndicatorProps) {
  const isMobile = useIsMobile();
  
  if (!isMobile) return null;
  
  return (
    <div className={cn(
      'flex items-center justify-center py-2',
      className
    )}>
      <div className="w-8 h-1 bg-border rounded-full" />
    </div>
  );
}

interface MobileNavBarProps {
  children: React.ReactNode;
  className?: string;
}

export function MobileNavBar({ children, className }: MobileNavBarProps) {
  const isMobile = useIsMobile();
  
  return (
    <nav className={cn(
      'bg-background/95 backdrop-blur-sm border-t border-border',
      isMobile && 'fixed bottom-0 left-0 right-0 z-50 pb-safe',
      className
    )}>
      <div className="flex items-center justify-around py-2 px-4">
        {children}
      </div>
    </nav>
  );
}

interface FloatingActionButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export function FloatingActionButton({ 
  children, 
  onClick, 
  className 
}: FloatingActionButtonProps) {
  const isMobile = useIsMobile();
  
  return (
    <Button
      size="lg"
      onClick={onClick}
      className={cn(
        'fixed bottom-6 right-6 z-40 rounded-full shadow-lg',
        'w-14 h-14 p-0',
        'hover:scale-110 active:scale-95 transition-all duration-200',
        isMobile && 'bottom-20 shadow-2xl', // Account for mobile nav
        className
      )}
    >
      {children}
    </Button>
  );
}

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
  disabled?: boolean;
}

export function PullToRefresh({ 
  onRefresh, 
  children, 
  disabled = false 
}: PullToRefreshProps) {
  // This would integrate with a pull-to-refresh library in a real implementation
  // For now, it's a wrapper that can be enhanced later
  return <div>{children}</div>;
}

interface SafeAreaProps {
  children: React.ReactNode;
  className?: string;
  top?: boolean;
  bottom?: boolean;
}

export function SafeArea({ 
  children, 
  className, 
  top = true, 
  bottom = true 
}: SafeAreaProps) {
  return (
    <div className={cn(
      top && 'pt-safe-top',
      bottom && 'pb-safe-bottom',
      className
    )}>
      {children}
    </div>
  );
}
