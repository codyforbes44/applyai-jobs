import { useState, useEffect, useRef } from "react";
import { generateImageObjectSchema } from "@/utils/seo/schemas";
import type { ImageObject } from "@/utils/seo/schemas";
import { generateSrcSet, toWebP, getAspectRatio, getLQIP } from "@/utils/performance/imageOptimizer";
import { cn } from "@/lib/utils";

interface SEOImageProps {
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  className?: string;
  loading?: "lazy" | "eager";
  priority?: boolean;
  sizes?: string;
  srcSet?: string;
  fetchPriority?: "high" | "low" | "auto";
  decoding?: "async" | "sync" | "auto";
}

export function SEOImage({
  src,
  alt,
  caption,
  width,
  height,
  className = "",
  loading = "lazy",
  priority = false,
  sizes,
  srcSet,
  fetchPriority,
  decoding = "async"
}: SEOImageProps) {
  const [isInView, setIsInView] = useState(priority);
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const pictureRef = useRef<HTMLElement>(null);

  // Generate responsive srcset if not provided and dimensions available
  const responsiveSrcSet = srcSet || (width ? generateSrcSet(src) : undefined);
  const webpSrc = !src.startsWith('http') ? toWebP(src) : undefined;
  const lqip = getLQIP(src);
  const aspectRatio = width && height ? getAspectRatio(width, height) : undefined;

  useEffect(() => {
    if (priority) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: "50px"
      }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, [priority]);

  useEffect(() => {
    if (!isInView) return;

    const imageSchema: ImageObject = {
      url: src.startsWith('http') ? src : `https://applyai.jobs${src}`,
      ...(width && { width }),
      ...(height && { height }),
      ...(caption && { caption })
    };

    const schema = generateImageObjectSchema(imageSchema);
    const scriptId = `image-schema-${src.replace(/[^a-zA-Z0-9]/g, '-')}`;
    
    const existing = document.getElementById(scriptId);
    if (existing) return;

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schema);
    document.head.appendChild(script);

    return () => {
      const scriptToRemove = document.getElementById(scriptId);
      if (scriptToRemove) scriptToRemove.remove();
    };
  }, [src, width, height, caption, isInView]);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  return (
    <figure className={className}>
      <div 
        className="relative overflow-hidden"
        style={aspectRatio ? { aspectRatio } : undefined}
      >
        {/* Low-quality placeholder for progressive loading */}
        {!isLoaded && !priority && (
          <img
            src={lqip}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover blur-sm"
          />
        )}
        
        {/* Picture element with WebP support */}
        <picture ref={pictureRef}>
          {webpSrc && isInView && (
            <source
              type="image/webp"
              srcSet={webpSrc}
              sizes={sizes}
            />
          )}
          
          <img
            ref={imgRef}
            src={isInView ? src : lqip}
            srcSet={isInView ? responsiveSrcSet : undefined}
            sizes={sizes}
            alt={alt}
            width={width}
            height={height}
            loading={priority ? "eager" : loading}
            fetchPriority={fetchPriority || (priority ? "high" : "auto")}
            decoding={decoding}
            onLoad={handleLoad}
            className={cn(
              "w-full h-auto transition-opacity duration-300",
              isLoaded ? "opacity-100" : "opacity-0",
              className
            )}
          />
        </picture>
      </div>
      
      {caption && (
        <figcaption className="text-sm text-muted-foreground mt-2">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
