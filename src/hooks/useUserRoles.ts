import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export type AppRole = 'admin' | 'hr' | 'jobseeker' | 'employer' | 'unauthorized';

interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
  updated_at: string;
}

export function useUserRoles() {
  const { user } = useAuth();
  const [userRoles, setUserRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);

  // Load user roles on mount and when user changes
  useEffect(() => {
    if (user) {
      loadUserRoles(user.id);
    } else {
      setUserRoles([]);
      setLoading(false);
    }
  }, [user]);

  const loadUserRoles = async (userId: string) => {
    try {
      setLoading(true);
      console.log('🔍 Loading roles for user:', userId);
      
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId);

      console.log('📊 Roles query result:', { data, error });

      if (error) throw error;
      
      // Convert 'candidate' to 'jobseeker' for backwards compatibility
      const roles = data?.map(r => ( (r as any).role === 'candidate' ? 'jobseeker' : r.role)) || [];
      console.log('✅ Loaded roles:', roles);
      setUserRoles(roles as AppRole[]);
    } catch (error) {
      console.error('❌ Error loading user roles:', error);
      setUserRoles([]);
    } finally {
      setLoading(false);
    }
  };

  // Check if user has a specific role
  const hasRole = useCallback((role: AppRole): boolean => {
    return userRoles.includes(role);
  }, [userRoles]);

  // Check if user has any of the specified roles
  const hasAnyRole = useCallback((roles: AppRole[]): boolean => {
    return roles.some(role => userRoles.includes(role));
  }, [userRoles]);

  // Get primary role (first role in priority order)
  const getPrimaryRole = useCallback((): AppRole | null => {
    const rolePriority: AppRole[] = ['admin', 'hr', 'employer', 'jobseeker'];
    
    for (const role of rolePriority) {
      if (userRoles.includes(role)) {
        return role;
      }
    }
    
    return userRoles[0] || null;
  }, [userRoles]);

  // Add a role to a user (admin only)
  const addUserRole = async (userId: string, role: AppRole) => {
    // Skip unauthorized role for now since it's not in DB types yet
    if (role === 'unauthorized') {
      toast.error('Unauthorized role cannot be manually assigned');
      return;
    }
    
    try {
      const { error } = await supabase
        .from('user_roles')
        .insert({ user_id: userId, role: role as any });

      if (error) throw error;

      // Log security event
      await supabase
        .from('security_events')
        .insert({
          user_id: userId,
          event_type: 'role_added',
          event_details: {
            role,
            added_by: user?.id
          }
        });

      toast.success(`Role ${role} added successfully`);
      
      // Reload roles if it's for the current user
      if (userId === user?.id) {
        await loadUserRoles(userId);
      }
    } catch (error) {
      console.error('Error adding user role:', error);
      toast.error('Failed to add role');
      throw error;
    }
  };

  // Remove a role from a user (admin only)
  const removeUserRole = async (userId: string, role: AppRole) => {
    // Skip unauthorized role for now since it's not in DB types yet
    if (role === 'unauthorized') {
      toast.error('Unauthorized role cannot be manually removed');
      return;
    }
    
    try {
      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId)
        .eq('role', role as any);

      if (error) throw error;

      // Log security event
      await supabase
        .from('security_events')
        .insert({
          user_id: userId,
          event_type: 'role_removed',
          event_details: {
            role,
            removed_by: user?.id
          }
        });

      toast.success(`Role ${role} removed successfully`);
      
      // Reload roles if it's for the current user
      if (userId === user?.id) {
        await loadUserRoles(userId);
      }
    } catch (error) {
      console.error('Error removing user role:', error);
      toast.error('Failed to remove role');
      throw error;
    }
  };

  // Get all users with their roles (admin only)
  const getAllUsersWithRoles = async () => {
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

      // Combine profiles with their roles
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
  };

  // Memoize role checks to prevent unnecessary re-renders
  const isAdmin = useMemo(() => userRoles.includes('admin'), [userRoles]);
  const isHR = useMemo(() => userRoles.includes('hr'), [userRoles]);
  const isEmployer = useMemo(() => userRoles.includes('employer'), [userRoles]);
  const isJobseeker = useMemo(() => userRoles.includes('jobseeker'), [userRoles]);
  const isUnauthorized = useMemo(() => userRoles.includes('unauthorized'), [userRoles]);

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
    isUnauthorized,
  };
}