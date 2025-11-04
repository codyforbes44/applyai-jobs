import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { generateDeviceFingerprint, getDeviceName } from '@/utils/deviceFingerprint';

interface SignInOptions {
  email: string;
  password: string;
  requireAdminRole?: boolean;
  onSuccess?: () => void;
}

export function useAuthSignIn() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const cleanupAuthState = () => {
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
        localStorage.removeItem(key);
      }
    });
    Object.keys(sessionStorage || {}).forEach((key) => {
      if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
        sessionStorage.removeItem(key);
      }
    });
  };

  const signIn = async ({ email, password, requireAdminRole = false, onSuccess }: SignInOptions) => {
    setLoading(true);
    try {
      // Check progressive rate limiting
      const { data: rateLimitData } = await supabase.rpc('check_auth_rate_limit_progressive', {
        p_identifier: email.trim().toLowerCase()
      });

      const rateLimitCheck = rateLimitData?.[0];

      if (rateLimitCheck && !rateLimitCheck.allowed) {
        const minutes = Math.ceil(rateLimitCheck.delay_seconds / 60);
        throw new Error(`Too many failed attempts. Please try again in ${minutes} minute${minutes > 1 ? 's' : ''}.`);
      }

      if (rateLimitCheck && rateLimitCheck.delay_seconds > 0) {
        toast({
          title: "Please wait",
          description: `Security delay: ${rateLimitCheck.delay_seconds} seconds remaining...`,
        });
        await new Promise(resolve => setTimeout(resolve, rateLimitCheck.delay_seconds * 1000));
      }

      cleanupAuthState();
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (err) {
        // Continue even if this fails
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          throw new Error('Invalid email or password. Please check your credentials and try again.');
        }
        if (error.message.includes('Email not confirmed')) {
          throw new Error('Please verify your email address before signing in. Check your inbox for the verification link.');
        }
        throw error;
      }

      if (data.user) {
        // Register device fingerprint for security tracking
        try {
          const fingerprint = await generateDeviceFingerprint();
          const deviceName = getDeviceName();
          
          await supabase
            .from('device_fingerprints')
            .upsert({
              user_id: data.user.id,
              fingerprint_hash: fingerprint,
              device_name: deviceName,
              last_used: new Date().toISOString(),
            }, {
              onConflict: 'user_id,fingerprint_hash'
            });
        } catch (error) {
          console.error('Failed to register device fingerprint:', error);
          // Continue with login even if fingerprinting fails
        }

        // Check for admin role if required
        if (requireAdminRole) {
          const { data: roles, error: roleError } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', data.user.id)
            .in('role', ['admin', 'hr'])
            .maybeSingle();

          if (roleError) {
            console.error('Role check error:', roleError);
            await supabase.auth.signOut();
            throw new Error('Unable to verify admin privileges. Please contact support.');
          }

          if (!roles) {
            await supabase.auth.signOut();
            throw new Error('Access denied. This account does not have administrator privileges.');
          }

          // Log security event for admin access
          await supabase.from('security_events').insert({
            user_id: data.user.id,
            event_type: 'admin_login',
            event_data: { email: email.trim().toLowerCase() }
          });

          toast({
            title: "Administrator access granted",
            description: "Welcome to the admin panel.",
          });
          
          if (onSuccess) {
            onSuccess();
          } else {
            navigate('/admin');
          }
        } else {
          toast({
            title: "Welcome back!",
            description: "Successfully signed in.",
          });
          
          if (onSuccess) {
            onSuccess();
          } else {
            navigate('/dashboard');
          }
        }
      }
    } catch (error: any) {
      console.error('Sign in error:', error);
      toast({
        title: "Sign In Failed",
        description: error.message || "Failed to sign in. Please try again.",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return { signIn, loading };
}
