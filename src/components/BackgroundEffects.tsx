import { useEffect, useRef, useCallback } from 'react';

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  blinkDuration: number;
  blinkDelay: number;
  velocity: { x: number; y: number };
}

interface BackgroundEffectsProps {
  density?: number;
  animated?: boolean;
  theme?: 'light' | 'dark';
}

const BackgroundEffects = ({ 
  density = 0.8, 
  animated = true,
  theme = 'dark' 
}: BackgroundEffectsProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const isReducedMotion = useRef(false);

  // Check for reduced motion preference
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    isReducedMotion.current = mediaQuery.matches;
    
    const handleChange = (e: MediaQueryListEvent) => {
      isReducedMotion.current = e.matches;
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const initStars = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    starsRef.current = [];
    const starCount = Math.floor((canvas.width * canvas.height) / (4000 / density));
    
    for (let i = 0; i < starCount; i++) {
      starsRef.current.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 1.5 + 0.3,
        opacity: Math.random() * 0.4 + 0.3,
        blinkDuration: 2000 + Math.random() * 6000,
        blinkDelay: Math.random() * 4000,
        velocity: {
          x: (Math.random() - 0.5) * 0.1,
          y: (Math.random() - 0.5) * 0.1,
        },
      });
    }
  }, [density]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initStars();
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const draw = (timestamp: number) => {
      if (!animated || isReducedMotion.current) return;
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      starsRef.current.forEach((star) => {
        // Subtle movement
        star.x += star.velocity.x;
        star.y += star.velocity.y;
        
        // Wrap around edges
        if (star.x < 0) star.x = canvas.width;
        if (star.x > canvas.width) star.x = 0;
        if (star.y < 0) star.y = canvas.height;
        if (star.y > canvas.height) star.y = 0;

        ctx.beginPath();
        
        // Twinkling effect
        const normalizedTime = (timestamp % (star.blinkDuration + star.blinkDelay)) / star.blinkDuration;
        const twinkleFactor = normalizedTime < 1 
          ? 0.3 + 0.7 * Math.sin(normalizedTime * Math.PI * 2)
          : 1;
        
        const baseColor = theme === 'dark' ? '255, 255, 255' : '100, 100, 100';
        ctx.fillStyle = `rgba(${baseColor}, ${star.opacity * twinkleFactor})`;
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameRef.current = requestAnimationFrame(draw);
    };
    
    if (animated && !isReducedMotion.current) {
      animationFrameRef.current = requestAnimationFrame(draw);
    } else {
      // Static fallback
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      starsRef.current.forEach((star) => {
        ctx.beginPath();
        const baseColor = theme === 'dark' ? '255, 255, 255' : '120, 120, 120';
        ctx.fillStyle = `rgba(${baseColor}, ${star.opacity * 0.6})`;
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [animated, theme, initStars]);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 w-full h-full pointer-events-none z-0 opacity-60"
      style={{ mixBlendMode: theme === 'dark' ? 'screen' : 'multiply' }}
    />
  );
};

export default BackgroundEffects;