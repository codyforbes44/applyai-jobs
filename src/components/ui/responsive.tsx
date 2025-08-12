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
  sm: 'px-4 sm:px-6',
  md: 'px-4 sm:px-6 lg:px-8',
  lg: 'px-4 sm:px-6 lg:px-8 xl:px-12',
  xl: 'px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16'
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
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
    '2xl'?: number;
  };
  gap?: 'sm' | 'md' | 'lg' | 'xl';
}

const gapClasses = {
  sm: 'gap-4',
  md: 'gap-6',
  lg: 'gap-8',
  xl: 'gap-12'
};

export function ResponsiveGrid({ 
  children, 
  className, 
  cols = { xs: 1, md: 2, lg: 3 },
  gap = 'md'
}: ResponsiveGridProps) {
  const gridClasses = [];
  
  if (cols.xs) gridClasses.push(`grid-cols-${cols.xs}`);
  if (cols.sm) gridClasses.push(`sm:grid-cols-${cols.sm}`);
  if (cols.md) gridClasses.push(`md:grid-cols-${cols.md}`);
  if (cols.lg) gridClasses.push(`lg:grid-cols-${cols.lg}`);
  if (cols.xl) gridClasses.push(`xl:grid-cols-${cols.xl}`);
  if (cols['2xl']) gridClasses.push(`2xl:grid-cols-${cols['2xl']}`);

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
    xs?: 'row' | 'col';
    sm?: 'row' | 'col';
    md?: 'row' | 'col';
    lg?: 'row' | 'col';
    xl?: 'row' | 'col';
  };
  gap?: 'sm' | 'md' | 'lg' | 'xl';
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
}

export function ResponsiveStack({ 
  children, 
  className, 
  direction = { xs: 'col', md: 'row' },
  gap = 'md',
  align = 'start',
  justify = 'start'
}: ResponsiveStackProps) {
  const directionClasses = [];
  
  if (direction.xs) directionClasses.push(`flex-${direction.xs}`);
  if (direction.sm) directionClasses.push(`sm:flex-${direction.sm}`);
  if (direction.md) directionClasses.push(`md:flex-${direction.md}`);
  if (direction.lg) directionClasses.push(`lg:flex-${direction.lg}`);
  if (direction.xl) directionClasses.push(`xl:flex-${direction.xl}`);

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
    xs?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl';
    sm?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl';
    md?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl';
    lg?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl';
    xl?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl';
  };
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  align?: {
    xs?: 'left' | 'center' | 'right';
    sm?: 'left' | 'center' | 'right';
    md?: 'left' | 'center' | 'right';
    lg?: 'left' | 'center' | 'right';
  };
  as?: 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'span' | 'div';
}

export function ResponsiveText({ 
  children, 
  className, 
  size = { xs: 'base', md: 'lg' },
  weight = 'normal',
  align = { xs: 'left' },
  as: Component = 'p'
}: ResponsiveTextProps) {
  const sizeClasses = [];
  
  if (size.xs) sizeClasses.push(`text-${size.xs}`);
  if (size.sm) sizeClasses.push(`sm:text-${size.sm}`);
  if (size.md) sizeClasses.push(`md:text-${size.md}`);
  if (size.lg) sizeClasses.push(`lg:text-${size.lg}`);
  if (size.xl) sizeClasses.push(`xl:text-${size.xl}`);

  const alignClasses = [];
  if (align.xs) alignClasses.push(`text-${align.xs}`);
  if (align.sm) alignClasses.push(`sm:text-${align.sm}`);
  if (align.md) alignClasses.push(`md:text-${align.md}`);
  if (align.lg) alignClasses.push(`lg:text-${align.lg}`);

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