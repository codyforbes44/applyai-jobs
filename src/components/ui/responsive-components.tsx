
import { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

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
      <CardContent className={padding || "p-3 sm:p-4 md:p-6"}>
        {children}
      </CardContent>
    </Card>
  );
}

interface ResponsiveButtonProps {
  children: ReactNode;
  className?: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: { 
    mobile?: "default" | "sm" | "lg" | "icon"; 
    tabletPortrait?: "default" | "sm" | "lg" | "icon"; 
    tabletLandscape?: "default" | "sm" | "lg" | "icon"; 
    desktop?: "default" | "sm" | "lg" | "icon";
    ultrawide?: "default" | "sm" | "lg" | "icon";
  } | "default" | "sm" | "lg" | "icon";
  fullWidth?: { 
    mobile?: boolean; 
    tabletPortrait?: boolean; 
    tabletLandscape?: boolean; 
    desktop?: boolean;
    ultrawide?: boolean;
  } | boolean;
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
  
  // Handle responsive size
  const getSizeClasses = () => {
    if (typeof size === 'object') {
      const classes = [];
      if (size.mobile === 'sm') classes.push('h-8 px-2 text-sm');
      else if (size.mobile === 'lg') classes.push('h-12 px-6 text-lg');
      else if (size.mobile === 'icon') classes.push('h-9 w-9 p-0');
      else classes.push('h-10 px-4');
      
      if (size.tabletPortrait === 'sm') classes.push('sm:h-9 sm:px-3 sm:text-sm');
      else if (size.tabletPortrait === 'lg') classes.push('sm:h-12 sm:px-8 sm:text-lg');
      else if (size.tabletPortrait === 'icon') classes.push('sm:h-10 sm:w-10');
      else if (size.tabletPortrait) classes.push('sm:h-10 sm:px-4');
      
      if (size.tabletLandscape === 'sm') classes.push('md:h-9 md:px-3 md:text-sm');
      else if (size.tabletLandscape === 'lg') classes.push('md:h-12 md:px-8 md:text-lg');
      else if (size.tabletLandscape === 'icon') classes.push('md:h-10 md:w-10');
      else if (size.tabletLandscape) classes.push('md:h-10 md:px-4');
      
      if (size.desktop === 'sm') classes.push('lg:h-9 lg:px-3 lg:text-sm');
      else if (size.desktop === 'lg') classes.push('lg:h-12 lg:px-8 lg:text-lg');
      else if (size.desktop === 'icon') classes.push('lg:h-10 lg:w-10');
      else if (size.desktop) classes.push('lg:h-10 lg:px-4');
      
      return classes.join(' ');
    }
    return '';
  };

  // Handle responsive fullWidth
  const getFullWidthClasses = () => {
    if (typeof fullWidth === 'object') {
      const classes = [];
      if (fullWidth.mobile) classes.push('w-full');
      if (fullWidth.tabletPortrait !== undefined) classes.push(fullWidth.tabletPortrait ? 'sm:w-full' : 'sm:w-auto');
      if (fullWidth.tabletLandscape !== undefined) classes.push(fullWidth.tabletLandscape ? 'md:w-full' : 'md:w-auto');
      if (fullWidth.desktop !== undefined) classes.push(fullWidth.desktop ? 'lg:w-full' : 'lg:w-auto');
      return classes.join(' ');
    }
    return fullWidth ? 'w-full' : '';
  };

  return (
    <Button
      size={typeof size === 'string' ? size : 'default'}
      className={cn(
        'transition-all duration-200 min-h-[44px] touch-manipulation',
        getSizeClasses(),
        getFullWidthClasses(),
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
      'mx-auto px-3 sm:px-4 md:px-6 lg:px-8',
      maxWidthClasses[maxWidth],
      className
    )}>
      {children}
    </div>
  );
}
