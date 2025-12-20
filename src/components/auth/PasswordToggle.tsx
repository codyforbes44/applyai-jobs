import { Button } from '@/components/ui/button';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PasswordToggleProps {
  showPassword: boolean;
  onToggle: () => void;
  className?: string;
}

export function PasswordToggle({ showPassword, onToggle, className }: PasswordToggleProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={cn(
        "absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent",
        className
      )}
      onClick={onToggle}
      tabIndex={-1}
      aria-label={showPassword ? "Hide password" : "Show password"}
    >
      {showPassword ? (
        <EyeOff className="h-4 w-4" />
      ) : (
        <Eye className="h-4 w-4" />
      )}
    </Button>
  );
}
