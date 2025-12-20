import { useState } from 'react';
import { Check, X, ChevronDown, ChevronUp } from 'lucide-react';
import { useDeviceType } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface PasswordStrengthIndicatorProps {
  password: string;
  className?: string;
}

interface Requirement {
  label: string;
  met: boolean;
}

export function PasswordStrengthIndicator({ password, className }: PasswordStrengthIndicatorProps) {
  const deviceType = useDeviceType();
  const isMobile = deviceType === 'mobile';
  const [isExpanded, setIsExpanded] = useState(!isMobile);

  if (!password) return null;

  const requirements: Requirement[] = [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'One uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'One lowercase letter', met: /[a-z]/.test(password) },
    { label: 'One number', met: /\d/.test(password) },
    { label: 'One special character', met: /[!@#$%^&*(),.?":{}|<>]/.test(password) },
  ];

  const metCount = requirements.filter(r => r.met).length;
  const strength = metCount;

  const getStrengthLabel = () => {
    if (strength === 5) return 'Strong';
    if (strength >= 3) return 'Good';
    if (strength >= 2) return 'Fair';
    return 'Weak';
  };

  const getStrengthColor = () => {
    if (strength === 5) return 'bg-green-500';
    if (strength === 4) return 'bg-blue-500';
    if (strength === 3) return 'bg-yellow-500';
    if (strength === 2) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getStrengthWidth = () => {
    return `${(strength / 5) * 100}%`;
  };

  const RequirementItem = ({ requirement }: { requirement: Requirement }) => (
    <li className={cn(
      "flex items-center gap-2 transition-colors",
      requirement.met ? "text-green-600 dark:text-green-400" : "text-red-500 dark:text-red-400"
    )}>
      {requirement.met ? (
        <Check className="h-3 w-3 flex-shrink-0" />
      ) : (
        <X className="h-3 w-3 flex-shrink-0" />
      )}
      <span className={cn(
        isMobile ? "text-sm" : "text-xs"
      )}>
        {requirement.label}
      </span>
    </li>
  );

  // Mobile: Collapsible requirements
  if (isMobile) {
    return (
      <div className={cn("space-y-3", className)}>
        {/* Strength Bar */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className={cn(
                "h-full transition-all duration-300 rounded-full",
                getStrengthColor()
              )}
              style={{ width: getStrengthWidth() }}
            />
          </div>
          <span className={cn(
            "text-sm font-medium min-w-[50px] text-right",
            strength >= 3 ? "text-green-600 dark:text-green-400" : "text-orange-500"
          )}>
            {getStrengthLabel()}
          </span>
        </div>

        {/* Collapsible Requirements */}
        <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
          <CollapsibleTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full justify-between text-muted-foreground hover:text-foreground p-0 h-auto"
            >
              <span className="text-xs">
                Password requirements ({metCount}/5 met)
              </span>
              {isExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-2">
            <ul className="space-y-2">
              {requirements.map((req, index) => (
                <RequirementItem key={index} requirement={req} />
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      </div>
    );
  }

  // Desktop: Always visible requirements
  return (
    <div className={cn("space-y-3", className)}>
      {/* Strength Bar */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
          <div 
            className={cn(
              "h-full transition-all duration-300 rounded-full",
              getStrengthColor()
            )}
            style={{ width: getStrengthWidth() }}
          />
        </div>
        <span className="text-xs font-medium">
          {getStrengthLabel()}
        </span>
      </div>
      
      {/* Requirements List */}
      <div className="text-xs space-y-1 text-muted-foreground">
        <p className="font-medium">Password must include:</p>
        <ul className="space-y-1">
          {requirements.map((req, index) => (
            <RequirementItem key={index} requirement={req} />
          ))}
        </ul>
      </div>
    </div>
  );
}
