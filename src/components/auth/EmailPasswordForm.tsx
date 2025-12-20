import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, Lock, AlertCircle } from 'lucide-react';
import { PasswordToggle } from './PasswordToggle';
import { useDeviceType } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

interface EmailPasswordFormProps {
  email: string;
  password: string;
  onEmailChange: (email: string) => void;
  onPasswordChange: (password: string) => void;
  emailError?: string;
  passwordError?: string;
  showPassword: boolean;
  onTogglePassword: () => void;
  loading?: boolean;
  emailId?: string;
  passwordId?: string;
  onEmailBlur?: () => void;
  onPasswordBlur?: () => void;
}

export function EmailPasswordForm({
  email,
  password,
  onEmailChange,
  onPasswordChange,
  emailError,
  passwordError,
  showPassword,
  onTogglePassword,
  loading = false,
  emailId = 'email',
  passwordId = 'password',
  onEmailBlur,
  onPasswordBlur,
}: EmailPasswordFormProps) {
  const deviceType = useDeviceType();
  const isMobile = deviceType === 'mobile';

  return (
    <>
      <div className="space-y-2">
        <Label htmlFor={emailId} className="flex items-center gap-2">
          <Mail className={cn(isMobile ? "h-5 w-5" : "h-4 w-4")} />
          Email Address
        </Label>
        <Input
          id={emailId}
          type="email"
          inputMode="email"
          autoCapitalize="off"
          autoCorrect="off"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          onBlur={onEmailBlur}
          className={cn(
            "transition-all",
            emailError && 'border-destructive',
            isMobile && "min-h-[48px] text-base"
          )}
          required
          autoComplete="email"
          disabled={loading}
        />
        {emailError && (
          <p className={cn(
            "text-destructive flex items-center gap-1",
            isMobile ? "text-sm" : "text-sm"
          )}>
            <AlertCircle className="h-3 w-3" />
            {emailError}
          </p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor={passwordId} className="flex items-center gap-2">
          <Lock className={cn(isMobile ? "h-5 w-5" : "h-4 w-4")} />
          Password
        </Label>
        <div className="relative">
          <Input
            id={passwordId}
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            onBlur={onPasswordBlur}
            className={cn(
              "pr-10 transition-all",
              passwordError && 'border-destructive',
              isMobile && "min-h-[48px] text-base"
            )}
            required
            autoComplete="current-password"
            disabled={loading}
          />
          <PasswordToggle
            showPassword={showPassword}
            onToggle={onTogglePassword}
            className={cn(
              isMobile && "min-h-[48px] min-w-[48px]"
            )}
          />
        </div>
        {passwordError && (
          <p className={cn(
            "text-destructive flex items-center gap-1",
            isMobile ? "text-sm" : "text-sm"
          )}>
            <AlertCircle className="h-3 w-3" />
            {passwordError}
          </p>
        )}
      </div>
    </>
  );
}
