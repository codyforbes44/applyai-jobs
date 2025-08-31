
import { cn } from "@/lib/utils";

interface ResponsiveContainerProps {
  children: React.ReactNode;
  className?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}

const maxWidthClasses = {
  sm: 'max-w-2xl',
  md: 'max-w-4xl',
  lg: 'max-w-6xl',
  xl: 'max-w-7xl',
  '2xl': 'max-w-screen-2xl',
  '3xl': 'max-w-screen-3xl',
  full: 'max-w-full'
};

const paddingClasses = {
  none: '',
  sm: 'px-3 sm:px-4 md:px-6 lg:px-8',
  md: 'px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12',
  lg: 'px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16',
  xl: 'px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 2xl:px-20'
};

export function ResponsiveContainer({ 
  children, 
  className, 
  maxWidth = 'xl',
  padding = 'md'
}: ResponsiveContainerProps) {
  return (
    <div className={cn(
      'mx-auto w-full',
      maxWidthClasses[maxWidth],
      paddingClasses[padding],
      className
    )}>
      {children}
    </div>
  );
}

interface ResponsiveGridProps {
  children: React.ReactNode;
  className?: string;
  cols?: {
    mobile?: number;
    tabletPortrait?: number;
    tabletLandscape?: number;
    desktop?: number;
    ultrawide?: number;
  };
  gap?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

const gapClasses = {
  xs: 'gap-2',
  sm: 'gap-4',
  md: 'gap-6',
  lg: 'gap-8',
  xl: 'gap-12',
  '2xl': 'gap-16'
};

export function ResponsiveGrid({ 
  children, 
  className, 
  cols = { mobile: 1, tabletPortrait: 2, tabletLandscape: 3, desktop: 4 },
  gap = 'md'
}: ResponsiveGridProps) {
  const gridClasses = [];
  
  // Mobile (default)
  if (cols.mobile) gridClasses.push(`grid-cols-${cols.mobile}`);
  // Tablet Portrait (sm: 640px+)
  if (cols.tabletPortrait) gridClasses.push(`sm:grid-cols-${cols.tabletPortrait}`);
  // Tablet Landscape (md: 768px+)
  if (cols.tabletLandscape) gridClasses.push(`md:grid-cols-${cols.tabletLandscape}`);
  // Desktop (lg: 1024px+)
  if (cols.desktop) gridClasses.push(`lg:grid-cols-${cols.desktop}`);
  // Ultrawide (xl: 1280px+)
  if (cols.ultrawide) gridClasses.push(`xl:grid-cols-${cols.ultrawide}`);

  return (
    <div className={cn(
      'grid',
      gapClasses[gap],
      ...gridClasses,
      className
    )}>
      {children}
    </div>
  );
}

interface ResponsiveStackProps {
  children: React.ReactNode;
  className?: string;
  direction?: {
    mobile?: 'row' | 'col';
    tabletPortrait?: 'row' | 'col';
    tabletLandscape?: 'row' | 'col';
    desktop?: 'row' | 'col';
    ultrawide?: 'row' | 'col';
  };
  gap?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
}

export function ResponsiveStack({ 
  children, 
  className, 
  direction = { mobile: 'col', tabletLandscape: 'row' },
  gap = 'md',
  align = 'start',
  justify = 'start'
}: ResponsiveStackProps) {
  const directionClasses = [];
  
  if (direction.mobile) directionClasses.push(`flex-${direction.mobile}`);
  if (direction.tabletPortrait) directionClasses.push(`sm:flex-${direction.tabletPortrait}`);
  if (direction.tabletLandscape) directionClasses.push(`md:flex-${direction.tabletLandscape}`);
  if (direction.desktop) directionClasses.push(`lg:flex-${direction.desktop}`);
  if (direction.ultrawide) directionClasses.push(`xl:flex-${direction.ultrawide}`);

  const alignMap = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch'
  };

  const justifyMap = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
    around: 'justify-around',
    evenly: 'justify-evenly'
  };

  return (
    <div className={cn(
      'flex',
      gapClasses[gap],
      alignMap[align],
      justifyMap[justify],
      ...directionClasses,
      className
    )}>
      {children}
    </div>
  );
}

interface ResponsiveTextProps {
  children: React.ReactNode;
  className?: string;
  size?: {
    mobile?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl';
    tabletPortrait?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl';
    tabletLandscape?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl';
    desktop?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl';
    ultrawide?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl';
  };
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  align?: {
    mobile?: 'left' | 'center' | 'right';
    tabletPortrait?: 'left' | 'center' | 'right';
    tabletLandscape?: 'left' | 'center' | 'right';
    desktop?: 'left' | 'center' | 'right';
    ultrawide?: 'left' | 'center' | 'right';
  };
  as?: 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'span' | 'div';
}

export function ResponsiveText({ 
  children, 
  className, 
  size = { mobile: 'base', tabletLandscape: 'lg', desktop: 'xl' },
  weight = 'normal',
  align = { mobile: 'left' },
  as: Component = 'p'
}: ResponsiveTextProps) {
  const sizeClasses = [];
  
  if (size.mobile) sizeClasses.push(`text-${size.mobile}`);
  if (size.tabletPortrait) sizeClasses.push(`sm:text-${size.tabletPortrait}`);
  if (size.tabletLandscape) sizeClasses.push(`md:text-${size.tabletLandscape}`);
  if (size.desktop) sizeClasses.push(`lg:text-${size.desktop}`);
  if (size.ultrawide) sizeClasses.push(`xl:text-${size.ultrawide}`);

  const alignClasses = [];
  if (align.mobile) alignClasses.push(`text-${align.mobile}`);
  if (align.tabletPortrait) alignClasses.push(`sm:text-${align.tabletPortrait}`);
  if (align.tabletLandscape) alignClasses.push(`md:text-${align.tabletLandscape}`);
  if (align.desktop) alignClasses.push(`lg:text-${align.desktop}`);
  if (align.ultrawide) alignClasses.push(`xl:text-${align.ultrawide}`);

  const weightMap = {
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold'
  };

  return (
    <Component className={cn(
      weightMap[weight],
      ...sizeClasses,
      ...alignClasses,
      className
    )}>
      {children}
    </Component>
  );
}
