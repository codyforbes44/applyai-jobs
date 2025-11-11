import { useState, useEffect, useRef } from "react";
import { generateImageObjectSchema } from "@/utils/seo/schemas";
import type { ImageObject } from "@/utils/seo/schemas";

interface SEOImageProps {
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  className?: string;
  loading?: "lazy" | "eager";
  priority?: boolean;
}

export function SEOImage({
  src,
  alt,
  caption,
  width,
  height,
  className = "",
  loading = "lazy",
  priority = false
}: SEOImageProps) {
  const [isInView, setIsInView] = useState(priority);
  const imgRef = useRef<HTMLImageElement>(null);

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

  return (
    <figure className={className}>
      <img
        ref={imgRef}
        src={isInView ? src : undefined}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        className="w-full h-auto"
      />
      {caption && (
        <figcaption className="text-sm text-muted-foreground mt-2">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
