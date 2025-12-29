import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuthContext } from '@/contexts/AuthContext';

export type AppRole = 'admin' | 'hr' | 'jobseeker' | 'employer' | 'unauthorized';

/**
 * Hook to access user role state and actions.
 * This is a thin wrapper around useAuthContext for backwards compatibility.
 */
export function useUserRoles() {
  const {
    user,
    userRoles,
    rolesLoading: loading,
    hasRole,
    hasAnyRole,
    getPrimaryRole,
    addUserRole,
    removeUserRole,
    isAdmin,
    isHR,
    isEmployer,
    isJobseeker,
  } = useAuthContext();

  // Get all users with their roles (admin only)
  const getAllUsersWithRoles = useCallback(async () => {
    try {
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      const { data: roles, error: rolesError } = await supabase
        .from('user_roles')
        .select('*');

      if (rolesError) throw rolesError;

      const usersWithRoles = profiles?.map(profile => ({
        ...profile,
        roles: roles?.filter(role => role.user_id === profile.user_id).map((r: any) => 
          r.role === 'candidate' ? 'jobseeker' : r.role
        ) || []
      })) || [];

      return usersWithRoles;
    } catch (error) {
      console.error('Error loading users with roles:', error);
      throw error;
    }
  }, []);

  return {
    userRoles,
    loading,
    hasRole,
    hasAnyRole,
    getPrimaryRole,
    addUserRole,
    removeUserRole,
    getAllUsersWithRoles,
    isAdmin,
    isHR,
    isEmployer,
    isJobseeker,
    isUnauthorized: userRoles.includes('unauthorized'),
  };
}
