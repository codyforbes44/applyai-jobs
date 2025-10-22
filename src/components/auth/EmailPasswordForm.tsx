import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, Lock, AlertCircle } from 'lucide-react';
import { PasswordToggle } from './PasswordToggle';

interface EmailPasswordFormProps {
  email: string;
  password: string;
  onEmailChange: (email: string) => void;
  onPasswordChange: (password: string) => void;
  emailError?: string;
  showPassword: boolean;
  onTogglePassword: () => void;
  loading?: boolean;
  emailId?: string;
  passwordId?: string;
  onEmailBlur?: () => void;
}

export function EmailPasswordForm({
  email,
  password,
  onEmailChange,
  onPasswordChange,
  emailError,
  showPassword,
  onTogglePassword,
  loading = false,
  emailId = 'email',
  passwordId = 'password',
  onEmailBlur,
}: EmailPasswordFormProps) {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor={emailId} className="flex items-center gap-2">
          <Mail className="h-4 w-4" />
          Email Address
        </Label>
        <Input
          id={emailId}
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          onBlur={onEmailBlur}
          className={emailError ? 'border-destructive' : ''}
          required
          autoComplete="email"
          disabled={loading}
        />
        {emailError && (
          <p className="text-sm text-destructive flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            {emailError}
          </p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor={passwordId} className="flex items-center gap-2">
          <Lock className="h-4 w-4" />
          Password
        </Label>
        <div className="relative">
          <Input
            id={passwordId}
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            required
            autoComplete="current-password"
            disabled={loading}
          />
          <PasswordToggle
            showPassword={showPassword}
            onToggle={onTogglePassword}
          />
        </div>
      </div>
    </>
  );
}
