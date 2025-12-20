import { UserCircle, Building2 } from 'lucide-react';
import { useDeviceType } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

interface UserTypeSelectorProps {
  value: 'jobseeker' | 'employer';
  onChange: (value: 'jobseeker' | 'employer') => void;
  disabled?: boolean;
}

export function UserTypeSelector({ value, onChange, disabled }: UserTypeSelectorProps) {
  const deviceType = useDeviceType();
  const isMobile = deviceType === 'mobile';

  const options = [
    {
      id: 'jobseeker' as const,
      icon: UserCircle,
      label: 'Job Seeker',
      description: 'Looking for opportunities',
    },
    {
      id: 'employer' as const,
      icon: Building2,
      label: 'Employer',
      description: 'Hiring talent',
    },
  ];

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">I am a...</label>
      <div className="grid grid-cols-2 gap-3">
        {options.map((option) => {
          const Icon = option.icon;
          const isSelected = value === option.id;
          
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              disabled={disabled}
              className={cn(
                "flex flex-col items-center gap-2 rounded-lg border-2 transition-all",
                "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                // Touch-friendly sizing
                isMobile ? "p-4 min-h-[100px]" : "p-4",
                // Selection states
                isSelected
                  ? 'border-primary bg-primary/5'
                  : 'border-muted hover:border-primary/50 hover:bg-muted/30'
              )}
              aria-pressed={isSelected}
            >
              <Icon className={cn(
                "transition-colors",
                isMobile ? "h-7 w-7" : "h-6 w-6",
                isSelected ? "text-primary" : "text-muted-foreground"
              )} />
              <span className={cn(
                "font-medium",
                isMobile && "text-base"
              )}>
                {option.label}
              </span>
              <span className={cn(
                "text-muted-foreground text-center leading-tight",
                isMobile ? "text-xs" : "text-xs"
              )}>
                {option.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
