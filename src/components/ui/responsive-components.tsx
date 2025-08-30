
import { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

interface ResponsiveCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  padding?: string;
}

export function ResponsiveCard({ children, className, hover = false, padding }: ResponsiveCardProps) {
  return (
    <Card className={cn(
      hover && "hover:shadow-md transition-all duration-200",
      className
    )}>
      <CardContent className={padding || "p-4"}>
        {children}
      </CardContent>
    </Card>
  );
}

interface ResponsiveButtonProps {
  children: ReactNode;
  className?: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

export function ResponsiveButton({ 
  children, 
  className,
  size = "default",
  ...props 
}: ResponsiveButtonProps) {
  const isMobile = useIsMobile();
  
  return (
    <Button
      size={size}
      className={cn(
        'transition-all duration-200',
        isMobile && 'min-h-[44px] text-base font-medium',
        className
      )}
      {...props}
    >
      {children}
    </Button>
  );
}

interface ResponsiveContainerProps {
  children: ReactNode;
  className?: string;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full";
}

export function ResponsiveContainer({ 
  children, 
  className, 
  maxWidth = "full" 
}: ResponsiveContainerProps) {
  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    full: 'max-w-full'
  };

  return (
    <div className={cn(
      'mx-auto px-4 sm:px-6 lg:px-8',
      maxWidthClasses[maxWidth],
      className
    )}>
      {children}
    </div>
  );
}
