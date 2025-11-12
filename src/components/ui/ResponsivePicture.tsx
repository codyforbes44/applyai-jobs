import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { isWebPSupported } from "@/utils/performance/imageOptimizer";

interface ResponsivePictureProps {
  srcWebp?: string;
  srcAvif?: string;
  srcJpg: string;
  srcPng?: string;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
  className?: string;
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "low" | "auto";
  onLoad?: () => void;
  onError?: () => void;
}

/**
 * Responsive Picture Component
 * Serves modern image formats (AVIF, WebP) with fallbacks
 */
export function ResponsivePicture({
  srcWebp,
  srcAvif,
  srcJpg,
  srcPng,
  alt,
  width,
  height,
  sizes = "100vw",
  className = "",
  loading = "lazy",
  fetchPriority = "auto",
  onLoad,
  onError
}: ResponsivePictureProps) {
  const [webpSupport, setWebpSupport] = useState<boolean | null>(null);

  useEffect(() => {
    isWebPSupported().then(setWebpSupport);
  }, []);

  return (
    <picture>
      {/* AVIF - Best compression, newest format */}
      {srcAvif && (
        <source
          type="image/avif"
          srcSet={srcAvif}
          sizes={sizes}
        />
      )}
      
      {/* WebP - Good compression, wide support */}
      {srcWebp && webpSupport !== false && (
        <source
          type="image/webp"
          srcSet={srcWebp}
          sizes={sizes}
        />
      )}
      
      {/* Fallback to JPEG/PNG */}
      <img
        src={srcPng || srcJpg}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
        className={cn("w-full h-auto", className)}
        onLoad={onLoad}
        onError={onError}
      />
    </picture>
  );
}
