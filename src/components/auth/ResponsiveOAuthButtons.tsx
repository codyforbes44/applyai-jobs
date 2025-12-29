import { OAuthButton } from './OAuthButton';
import { useOAuthSignIn } from '@/hooks/useOAuthSignIn';

interface ResponsiveOAuthButtonsProps {
  disabled?: boolean;
}

export function ResponsiveOAuthButtons({ disabled }: ResponsiveOAuthButtonsProps) {
  const { signInWithOAuth, loading, activeProvider } = useOAuthSignIn();

  // Only Google and Microsoft providers
  const providers = [
    { provider: 'google' as const, oauthProvider: 'google' as const },
    { provider: 'azure' as const, oauthProvider: 'azure' as const },
  ];

  const renderOAuthButton = (
    provider: 'google' | 'azure',
    oauthProvider: 'google' | 'azure'
  ) => (
    <OAuthButton
      key={provider}
      provider={provider}
      onClick={() => signInWithOAuth(oauthProvider)}
      loading={loading && activeProvider === oauthProvider}
      disabled={disabled || (loading && activeProvider !== oauthProvider)}
    />
  );

  return (
    <div className="space-y-3">
      {providers.map(({ provider, oauthProvider }) =>
        renderOAuthButton(provider, oauthProvider)
      )}
      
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
