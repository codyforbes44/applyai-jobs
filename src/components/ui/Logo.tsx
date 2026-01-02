import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  className?: string;
  textClassName?: string;
}

const sizeClasses = {
  sm: "h-5 w-5",
  md: "h-6 w-6 sm:h-7 sm:w-7",
  lg: "h-7 w-7 sm:h-8 sm:w-8 lg:h-9 lg:w-9",
  xl: "h-10 w-10 sm:h-12 sm:w-12"
};

const textSizeClasses = {
  sm: "text-base",
  md: "text-lg sm:text-xl",
  lg: "text-xl sm:text-2xl lg:text-3xl",
  xl: "text-2xl sm:text-3xl lg:text-4xl"
};

export function Logo({ 
  size = "md", 
  showText = true, 
  className,
  textClassName 
}: LogoProps) {
  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <img 
        src="/apply-ai-logo.png" 
        alt="Apply AI Logo" 
        className={cn(sizeClasses[size], "object-contain")}
      />
      {showText && (
        <span className={cn(
          "font-bold text-foreground",
          textSizeClasses[size],
          textClassName
        )}>
          Apply AI
        </span>
      )}
    </div>
  );
}

export default Logo;
