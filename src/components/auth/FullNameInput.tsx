import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserCircle, AlertCircle } from 'lucide-react';
import { useDeviceType } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

interface FullNameInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  id?: string;
}

export function FullNameInput({
  value,
  onChange,
  error,
  disabled = false,
  id = 'fullname',
}: FullNameInputProps) {
  const deviceType = useDeviceType();
  const isMobile = deviceType === 'mobile';

  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="flex items-center gap-2">
        <UserCircle className={cn(
          isMobile ? "h-5 w-5" : "h-4 w-4"
        )} />
        Full Name
      </Label>
      <Input
        id={id}
        type="text"
        placeholder="John Doe"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "transition-all",
          error && 'border-destructive',
          isMobile && "min-h-[48px] text-base"
        )}
        required
        autoComplete="name"
        autoCapitalize="words"
        disabled={disabled}
      />
      {error && (
        <p className={cn(
          "text-destructive flex items-center gap-1",
          isMobile ? "text-sm" : "text-sm"
        )}>
          <AlertCircle className="h-3 w-3" />
          {error}
        </p>
      )}
    </div>
  );
}
