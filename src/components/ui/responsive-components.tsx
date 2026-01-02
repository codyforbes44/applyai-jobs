
import { ReactNode, ElementType } from 'react';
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

interface ResponsiveGridProps {
  children: ReactNode;
  className?: string;
  cols?: {
    mobile?: 1 | 2 | 3 | 4;
    tabletPortrait?: 1 | 2 | 3 | 4;
    tabletLandscape?: 1 | 2 | 3 | 4;
    desktop?: 1 | 2 | 3 | 4;
  };
  gap?: 'xs' | 'sm' | 'md' | 'lg';
}

export function ResponsiveGrid({ 
  children, 
  className,
  cols = { mobile: 1, tabletPortrait: 2, desktop: 2 },
  gap = 'md'
}: ResponsiveGridProps) {
  const colClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4'
  };

  const gapClasses = {
    xs: 'gap-1 sm:gap-2',
    sm: 'gap-2 sm:gap-3 md:gap-4',
    md: 'gap-3 sm:gap-4 md:gap-6',
    lg: 'gap-4 sm:gap-6 md:gap-8'
  };

  const gridClasses = [
    'grid',
    colClasses[cols.mobile || 1],
    cols.tabletPortrait && `sm:${colClasses[cols.tabletPortrait]}`,
    cols.tabletLandscape && `md:${colClasses[cols.tabletLandscape]}`,
    cols.desktop && `lg:${colClasses[cols.desktop]}`,
    gapClasses[gap]
  ].filter(Boolean).join(' ');

  return (
    <div className={cn(gridClasses, className)}>
      {children}
    </div>
  );
}

interface ResponsiveStackProps {
  children: ReactNode;
  className?: string;
  direction?: {
    mobile?: 'row' | 'col';
    tabletPortrait?: 'row' | 'col';
    tabletLandscape?: 'row' | 'col';
    desktop?: 'row' | 'col';
  };
  gap?: 'xs' | 'sm' | 'md' | 'lg';
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
}

export function ResponsiveStack({
  children,
  className,
  direction = { mobile: 'col', desktop: 'row' },
  gap = 'md',
  align = 'stretch',
  justify = 'start'
}: ResponsiveStackProps) {
  const gapClasses = {
    xs: 'gap-1 sm:gap-2',
    sm: 'gap-2 sm:gap-3 md:gap-4',
    md: 'gap-3 sm:gap-4 md:gap-6',
    lg: 'gap-4 sm:gap-6 md:gap-8'
  };

  const alignClasses = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch'
  };

  const justifyClasses = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
    around: 'justify-around'
  };

  const directionClasses = [
    direction.mobile === 'row' ? 'flex-row' : 'flex-col',
    direction.tabletPortrait && `sm:${direction.tabletPortrait === 'row' ? 'flex-row' : 'flex-col'}`,
    direction.tabletLandscape && `md:${direction.tabletLandscape === 'row' ? 'flex-row' : 'flex-col'}`,
    direction.desktop && `lg:${direction.desktop === 'row' ? 'flex-row' : 'flex-col'}`
  ].filter(Boolean).join(' ');

  return (
    <div className={cn(
      'flex',
      directionClasses,
      gapClasses[gap],
      alignClasses[align],
      justifyClasses[justify],
      className
    )}>
      {children}
    </div>
  );
}

interface ResponsiveTextProps {
  children: ReactNode;
  as?: ElementType;
  size?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl';
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  className?: string;
}

export function ResponsiveText({
  children,
  as: Component = 'p',
  size = 'base',
  weight = 'normal',
  className
}: ResponsiveTextProps) {
  const sizeClasses = {
    xs: 'text-xs',
    sm: 'text-xs sm:text-sm',
    base: 'text-sm sm:text-base',
    lg: 'text-base sm:text-lg',
    xl: 'text-lg sm:text-xl md:text-2xl',
    '2xl': 'text-xl sm:text-2xl md:text-3xl',
    '3xl': 'text-2xl sm:text-3xl md:text-4xl'
  };

  const weightClasses = {
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold'
  };

  return (
    <Component className={cn(
      sizeClasses[size],
      weightClasses[weight],
      className
    )}>
      {children}
    </Component>
  );
}
