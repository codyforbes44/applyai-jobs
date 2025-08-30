
import { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

interface ResponsiveCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'sm' | 'md' | 'lg';
}

export function ResponsiveCard({ children, className, hover = false, padding = 'md' }: ResponsiveCardProps) {
  const paddingClasses = {
    sm: 'p-3',
    md: 'p-4', 
    lg: 'p-6'
  };

  return (
    <Card className={cn(
      hover && "hover:shadow-md transition-all duration-200",
      className
    )}>
      <CardContent className={paddingClasses[padding]}>
        {children}
      </CardContent>
    </Card>
  );
}

interface ResponsiveButtonProps {
  children: ReactNode;
  className?: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: { xs?: "default" | "sm" | "lg" | "icon"; sm?: "default" | "sm" | "lg" | "icon"; md?: "default" | "sm" | "lg" | "icon"; lg?: "default" | "sm" | "lg" | "icon" } | "default" | "sm" | "lg" | "icon";
  fullWidth?: { xs?: boolean; sm?: boolean; md?: boolean; lg?: boolean } | boolean;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

export function ResponsiveButton({ 
  children, 
  className, 
  size = "default",
  fullWidth = false,
  ...props 
}: ResponsiveButtonProps) {
  const isMobile = useIsMobile();
  
  // Handle responsive size
  const getResponsiveSize = () => {
    if (typeof size === 'object') {
      if (isMobile) return size.xs || size.sm || 'default';
      return size.lg || size.md || 'default';
    }
    return size;
  };

  // Handle responsive fullWidth
  const getResponsiveFullWidth = () => {
    if (typeof fullWidth === 'object') {
      if (isMobile) return fullWidth.xs || fullWidth.sm || false;
      return fullWidth.lg || fullWidth.md || false;
    }
    return fullWidth;
  };

  return (
    <Button
      size={getResponsiveSize()}
      className={cn(
        'transition-all duration-200',
        isMobile && 'min-h-[44px] text-base font-medium',
        getResponsiveFullWidth() && 'w-full',
        className
      )}
      {...props}
    >
      {children}
    </Button>
  );
}
