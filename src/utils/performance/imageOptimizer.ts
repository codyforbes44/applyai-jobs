/**
 * Image Optimization Utilities
 * Provides functions for responsive images, lazy loading, and format optimization
 */

export interface ImageDimensions {
  width: number;
  height: number;
}

export interface ResponsiveImageConfig {
  src: string;
  sizes?: string;
  widths?: number[];
  formats?: ('webp' | 'avif' | 'jpg' | 'png')[];
}

/**
 * Generate srcset string for responsive images
 */
export function generateSrcSet(
  baseSrc: string,
  widths: number[] = [320, 640, 768, 1024, 1280, 1920]
): string {
  const extension = baseSrc.split('.').pop() || 'jpg';
  const baseUrl = baseSrc.replace(`.${extension}`, '');
  
  return widths
    .map(width => `${baseUrl}-${width}w.${extension} ${width}w`)
    .join(', ');
}

/**
 * Generate WebP srcset with fallback
 */
export function generateWebPSrcSet(
  baseSrc: string,
  widths: number[] = [320, 640, 768, 1024, 1280, 1920]
): { webp: string; fallback: string } {
  const extension = baseSrc.split('.').pop() || 'jpg';
  const baseUrl = baseSrc.replace(`.${extension}`, '');
  
  const webp = widths
    .map(width => `${baseUrl}-${width}w.webp ${width}w`)
    .join(', ');
  
  const fallback = widths
    .map(width => `${baseUrl}-${width}w.${extension} ${width}w`)
    .join(', ');
  
  return { webp, fallback };
}

/**
 * Calculate aspect ratio from dimensions
 */
export function getAspectRatio(width: number, height: number): string {
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(width, height);
  return `${width / divisor} / ${height / divisor}`;
}

/**
 * Get optimal sizes attribute based on layout
 */
export function getOptimalSizes(layout: 'full' | 'half' | 'third' | 'quarter'): string {
  const sizeMap = {
    full: '100vw',
    half: '(max-width: 768px) 100vw, 50vw',
    third: '(max-width: 768px) 100vw, 33vw',
    quarter: '(max-width: 768px) 50vw, 25vw'
  };
  return sizeMap[layout];
}

/**
 * Preload critical image
 */
export function preloadImage(src: string, type: 'image/webp' | 'image/jpeg' | 'image/png' = 'image/jpeg') {
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.href = src;
  link.type = type;
  link.setAttribute('fetchpriority', 'high');
  document.head.appendChild(link);
}

/**
 * Check if WebP is supported
 */
export function isWebPSupported(): Promise<boolean> {
  return new Promise(resolve => {
    const webP = 'data:image/webp;base64,UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoBAAEAAwA0JaQAA3AA/vuUAAA=';
    const img = new Image();
    img.onload = img.onerror = () => resolve(img.height === 1);
    img.src = webP;
  });
}

/**
 * Convert image URL to WebP format
 */
export function toWebP(src: string): string {
  if (src.startsWith('http')) return src; // External images
  const extension = src.split('.').pop();
  if (extension === 'webp') return src;
  return src.replace(`.${extension}`, '.webp');
}

/**
 * Get image format from URL
 */
export function getImageFormat(src: string): 'webp' | 'avif' | 'jpg' | 'png' | 'svg' {
  const extension = src.split('.').pop()?.toLowerCase() || 'jpg';
  if (extension === 'jpeg') return 'jpg';
  return extension as 'webp' | 'avif' | 'jpg' | 'png' | 'svg';
}

/**
 * Create Low-Quality Image Placeholder (LQIP)
 */
export function getLQIP(src: string): string {
  // For production, this would generate actual tiny blurred images
  // For now, return a data URL with a gray placeholder
  return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2YwZjBmMCIvPjwvc3ZnPg==';
}

/**
 * Calculate intrinsic size for responsive images
 */
export function calculateIntrinsicSize(
  containerWidth: number,
  aspectRatio: number
): ImageDimensions {
  return {
    width: containerWidth,
    height: Math.round(containerWidth / aspectRatio)
  };
}
