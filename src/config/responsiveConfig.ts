/**
 * Shared responsive configuration for consistent touch targets and breakpoints
 */

export const TOUCH_TARGETS = {
  /** Apple HIG minimum touch target */
  minimum: 44,
  /** Comfortable touch target for primary actions */
  comfortable: 48,
  /** Large touch target for prominent CTAs */
  large: 56,
} as const;

export const BREAKPOINTS = {
  /** Mobile devices (< 640px) */
  mobile: 640,
  /** Tablet portrait (640px - 768px) */
  tabletPortrait: 768,
  /** Tablet landscape (768px - 1024px) */
  tabletLandscape: 1024,
  /** Desktop (1024px - 1280px) */
  desktop: 1280,
  /** Ultrawide (> 1280px) */
  ultrawide: 1536,
} as const;

export const SPACING = {
  /** Extra small spacing */
  xs: 'gap-1 sm:gap-2',
  /** Small spacing */
  sm: 'gap-2 sm:gap-3 md:gap-4',
  /** Medium spacing */
  md: 'gap-3 sm:gap-4 md:gap-6',
  /** Large spacing */
  lg: 'gap-4 sm:gap-6 md:gap-8',
  /** Extra large spacing */
  xl: 'gap-6 sm:gap-8 md:gap-12',
} as const;

export const CONTAINER_PADDING = {
  /** No padding */
  none: '',
  /** Small padding */
  sm: 'px-3 sm:px-4 md:px-6',
  /** Medium padding */
  md: 'px-4 sm:px-6 md:px-8',
  /** Large padding */
  lg: 'px-4 sm:px-6 md:px-8 lg:px-12',
} as const;

export const GRID_COLS = {
  /** Single column on all sizes */
  single: 'grid-cols-1',
  /** 1 col mobile, 2 cols tablet+ */
  twoCol: 'grid-cols-1 sm:grid-cols-2',
  /** 1 col mobile, 2 cols tablet, 3 cols desktop */
  threeCol: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  /** 1 col mobile, 2 cols tablet, 4 cols desktop */
  fourCol: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  /** Responsive auto-fit grid */
  autoFit: 'grid-cols-[repeat(auto-fit,minmax(280px,1fr))]',
} as const;

export const INPUT_HEIGHTS = {
  /** Default input height */
  default: 'h-10',
  /** Touch-friendly input height */
  touch: 'h-11 sm:h-10',
  /** Large input height for mobile */
  large: 'h-12 sm:h-11 md:h-10',
} as const;

export const DIALOG_WIDTHS = {
  /** Small dialog */
  sm: 'max-w-sm',
  /** Medium dialog */
  md: 'max-w-md',
  /** Large dialog */
  lg: 'max-w-lg',
  /** Extra large dialog */
  xl: 'max-w-xl',
  /** 2XL dialog */
  '2xl': 'max-w-2xl',
  /** Full width on mobile, constrained on larger screens */
  responsive: 'max-w-[95vw] sm:max-w-lg md:max-w-xl lg:max-w-2xl',
} as const;

export type TouchTargetSize = keyof typeof TOUCH_TARGETS;
export type BreakpointName = keyof typeof BREAKPOINTS;
export type SpacingSize = keyof typeof SPACING;
export type ContainerPaddingSize = keyof typeof CONTAINER_PADDING;
export type GridColsPreset = keyof typeof GRID_COLS;
export type InputHeightSize = keyof typeof INPUT_HEIGHTS;
export type DialogWidthSize = keyof typeof DIALOG_WIDTHS;
