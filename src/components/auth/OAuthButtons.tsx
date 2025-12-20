import { OAuthButton } from './OAuthButton';
import { useOAuthSignIn } from '@/hooks/useOAuthSignIn';

interface OAuthButtonsProps {
  disabled?: boolean;
}

export function OAuthButtons({ disabled }: OAuthButtonsProps) {
  const { signInWithOAuth, loading, activeProvider } = useOAuthSignIn();

  return (
    <div className="space-y-3">
      <OAuthButton
        provider="google"
        onClick={() => signInWithOAuth('google')}
        loading={loading && activeProvider === 'google'}
        disabled={disabled || (loading && activeProvider !== 'google')}
      />
      <OAuthButton
        provider="apple"
        onClick={() => signInWithOAuth('apple')}
        loading={loading && activeProvider === 'apple'}
        disabled={disabled || (loading && activeProvider !== 'apple')}
      />
      <OAuthButton
        provider="linkedin"
        onClick={() => signInWithOAuth('linkedin_oidc')}
        loading={loading && activeProvider === 'linkedin_oidc'}
        disabled={disabled || (loading && activeProvider !== 'linkedin_oidc')}
      />
      <OAuthButton
        provider="azure"
        onClick={() => signInWithOAuth('azure')}
        loading={loading && activeProvider === 'azure'}
        disabled={disabled || (loading && activeProvider !== 'azure')}
      />
      <OAuthButton
        provider="github"
        onClick={() => signInWithOAuth('github')}
        loading={loading && activeProvider === 'github'}
        disabled={disabled || (loading && activeProvider !== 'github')}
      />
      
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">
            or continue with email
          </span>
        </div>
      </div>
    </div>
  );
}
