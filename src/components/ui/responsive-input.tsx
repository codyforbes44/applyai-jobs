import * as React from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useDeviceType } from "@/hooks/use-mobile";
import { TOUCH_TARGETS } from "@/config/responsiveConfig";

interface ResponsiveInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  touchFriendly?: boolean;
}

export const ResponsiveInput = React.forwardRef<HTMLInputElement, ResponsiveInputProps>(
  ({ className, label, error, touchFriendly = true, id, ...props }, ref) => {
    const deviceType = useDeviceType();
    const isTouchDevice = deviceType === 'mobile' || deviceType === 'tabletPortrait';
    const inputId = id || `input-${React.useId()}`;

    return (
      <div className="space-y-1.5 sm:space-y-2">
        {label && (
          <Label 
            htmlFor={inputId}
            className={cn(
              "block font-medium",
              isTouchDevice ? "text-sm" : "text-sm"
            )}
          >
            {label}
          </Label>
        )}
        <Input
          ref={ref}
          id={inputId}
          className={cn(
            "w-full transition-all",
            touchFriendly && isTouchDevice && `min-h-[${TOUCH_TARGETS.comfortable}px]`,
            touchFriendly && "h-11 sm:h-10",
            error && "border-destructive focus-visible:ring-destructive",
            className
          )}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />
        {error && (
          <p 
            id={`${inputId}-error`}
            className="text-destructive text-xs sm:text-sm mt-1"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);
ResponsiveInput.displayName = "ResponsiveInput";

interface ResponsiveTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  touchFriendly?: boolean;
}

export const ResponsiveTextarea = React.forwardRef<HTMLTextAreaElement, ResponsiveTextareaProps>(
  ({ className, label, error, touchFriendly = true, id, rows = 4, ...props }, ref) => {
    const deviceType = useDeviceType();
    const isTouchDevice = deviceType === 'mobile' || deviceType === 'tabletPortrait';
    const textareaId = id || `textarea-${React.useId()}`;
    
    // Reduce rows on mobile for better viewport usage
    const responsiveRows = isTouchDevice ? Math.min(rows, 3) : rows;

    return (
      <div className="space-y-1.5 sm:space-y-2">
        {label && (
          <Label 
            htmlFor={textareaId}
            className="block text-sm font-medium"
          >
            {label}
          </Label>
        )}
        <Textarea
          ref={ref}
          id={textareaId}
          rows={responsiveRows}
          className={cn(
            "w-full transition-all resize-y",
            touchFriendly && isTouchDevice && "text-base", // Prevent zoom on iOS
            error && "border-destructive focus-visible:ring-destructive",
            className
          )}
          aria-invalid={!!error}
          aria-describedby={error ? `${textareaId}-error` : undefined}
          {...props}
        />
        {error && (
          <p 
            id={`${textareaId}-error`}
            className="text-destructive text-xs sm:text-sm mt-1"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);
ResponsiveTextarea.displayName = "ResponsiveTextarea";

interface ResponsiveFormGroupProps {
  children: React.ReactNode;
  className?: string;
  columns?: {
    mobile?: 1 | 2;
    tablet?: 1 | 2 | 3;
    desktop?: 1 | 2 | 3 | 4;
  };
}

export function ResponsiveFormGroup({ 
  children, 
  className,
  columns = { mobile: 1, tablet: 2, desktop: 2 }
}: ResponsiveFormGroupProps) {
  const colClasses = [
    `grid-cols-${columns.mobile || 1}`,
    columns.tablet && `sm:grid-cols-${columns.tablet}`,
    columns.desktop && `lg:grid-cols-${columns.desktop}`,
  ].filter(Boolean).join(' ');

  return (
    <div className={cn(
      "grid gap-4 sm:gap-6",
      colClasses,
      className
    )}>
      {children}
    </div>
  );
}
