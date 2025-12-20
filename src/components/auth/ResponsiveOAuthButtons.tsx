import { useState } from 'react';
import { OAuthButton } from './OAuthButton';
import { useOAuthSignIn } from '@/hooks/useOAuthSignIn';
import { useDeviceType } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ResponsiveOAuthButtonsProps {
  disabled?: boolean;
}

export function ResponsiveOAuthButtons({ disabled }: ResponsiveOAuthButtonsProps) {
  const { signInWithOAuth, loading, activeProvider } = useOAuthSignIn();
  const deviceType = useDeviceType();
  const [showMoreOptions, setShowMoreOptions] = useState(false);

  const isMobile = deviceType === 'mobile';
  const isTablet = deviceType === 'tabletPortrait' || deviceType === 'tabletLandscape';

  // Primary providers shown always
  const primaryProviders = [
    { provider: 'google' as const, oauthProvider: 'google' as const },
    { provider: 'apple' as const, oauthProvider: 'apple' as const },
  ];

  // Secondary providers - shown in expandable section on mobile
  const secondaryProviders = [
    { provider: 'twitter' as const, oauthProvider: 'twitter' as const },
    { provider: 'linkedin' as const, oauthProvider: 'linkedin_oidc' as const },
    { provider: 'azure' as const, oauthProvider: 'azure' as const },
    { provider: 'github' as const, oauthProvider: 'github' as const },
  ];

  const renderOAuthButton = (
    provider: 'google' | 'github' | 'apple' | 'linkedin' | 'azure' | 'twitter',
    oauthProvider: 'google' | 'github' | 'apple' | 'linkedin_oidc' | 'azure' | 'twitter'
  ) => (
    <OAuthButton
      key={provider}
      provider={provider}
      onClick={() => signInWithOAuth(oauthProvider)}
      loading={loading && activeProvider === oauthProvider}
      disabled={disabled || (loading && activeProvider !== oauthProvider)}
    />
  );

  // Mobile layout: 2 primary + expandable secondary
  if (isMobile) {
    return (
      <div className="space-y-3">
        {/* Primary OAuth buttons - always visible */}
        <div className="space-y-3">
          {primaryProviders.map(({ provider, oauthProvider }) =>
            renderOAuthButton(provider, oauthProvider)
          )}
        </div>

        {/* Expandable secondary options */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-full text-muted-foreground hover:text-foreground gap-2"
          onClick={() => setShowMoreOptions(!showMoreOptions)}
        >
          {showMoreOptions ? (
            <>
              <ChevronUp className="h-4 w-4" />
              Hide more options
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" />
              More sign-in options
            </>
          )}
        </Button>

        {showMoreOptions && (
          <div className="space-y-3 animate-in slide-in-from-top-2 duration-200">
            {secondaryProviders.map(({ provider, oauthProvider }) =>
              renderOAuthButton(provider, oauthProvider)
            )}
          </div>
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

  // Tablet layout: 2x2 grid + remaining
  if (isTablet) {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {primaryProviders.map(({ provider, oauthProvider }) =>
            renderOAuthButton(provider, oauthProvider)
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {secondaryProviders.slice(0, 2).map(({ provider, oauthProvider }) =>
            renderOAuthButton(provider, oauthProvider)
          )}
        </div>
        {secondaryProviders.slice(2).map(({ provider, oauthProvider }) =>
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

  // Desktop layout: full list
  return (
    <div className="space-y-3">
      {[...primaryProviders, ...secondaryProviders].map(({ provider, oauthProvider }) =>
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
