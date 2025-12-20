import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

type OAuthProvider = 'google' | 'github' | 'apple' | 'linkedin_oidc' | 'azure' | 'twitter';

export function useOAuthSignIn() {
  const [loading, setLoading] = useState(false);
  const [activeProvider, setActiveProvider] = useState<OAuthProvider | null>(null);
  const { toast } = useToast();

  const signInWithOAuth = async (provider: OAuthProvider) => {
    setLoading(true);
    setActiveProvider(provider);

    try {
      const redirectTo = `${window.location.origin}/auth`;
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo,
          queryParams: provider === 'google' ? {
            access_type: 'offline',
            prompt: 'consent',
          } : undefined,
        },
      });

      if (error) {
        throw error;
      }
    } catch (error: any) {
      console.error(`${provider} OAuth error:`, error);
      toast({
        title: 'Authentication Failed',
        description: error.message || `Failed to sign in with ${provider}. Please try again.`,
        variant: 'destructive',
      });
      setLoading(false);
      setActiveProvider(null);
    }
  };

  return {
    signInWithOAuth,
    loading,
    activeProvider,
  };
}
