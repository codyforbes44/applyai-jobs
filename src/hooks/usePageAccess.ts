import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useUserRoles } from '@/hooks/useUserRoles';
import { type AppRole } from '@/types/common';

export interface PageAccessRule {
  id: string;
  page_path: string;
  admin_section_id: string | null;
  required_roles: AppRole[];
  is_public: boolean;
  is_active: boolean;
  priority: number;
  created_at: string;
  updated_at: string;
}

export interface PageAccessLog {
  id: string;
  user_id: string | null;
  page_path: string;
  admin_section_id: string | null;
  access_granted: boolean;
  user_roles: string[];
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

export function usePageAccess() {
  const { user } = useAuth();
  const { isAdmin, userRoles, loading: rolesLoading } = useUserRoles();
  const [accessRules, setAccessRules] = useState<PageAccessRule[]>([]);
  const [loading, setLoading] = useState(true);

  // Load all access rules
  useEffect(() => {
    loadAccessRules();
  }, []);

  const loadAccessRules = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('page_access_rules')
        .select('*')
        .eq('is_active', true)
        .order('priority', { ascending: false });

      if (error) throw error;
      setAccessRules(data || []);
    } catch (error) {
      console.error('Error loading page access rules:', error);
      setAccessRules([]);
    } finally {
      setLoading(false);
    }
  };

  // Check if current user can access a specific page
  const checkAccess = useCallback(
    (pagePath: string): boolean => {
      if (!user || rolesLoading) return false;

      // Admins bypass all checks
      if (isAdmin) return true;

      // Find the access rule for this page
      const rule = accessRules.find((r) => r.page_path === pagePath);

      // If no rule found, deny access
      if (!rule) return false;

      // If page is public, allow access
      if (rule.is_public) return true;

      // Check if user has any of the required roles
      return rule.required_roles.some((role) => userRoles.includes(role));
    },
    [user, isAdmin, userRoles, accessRules, rolesLoading]
  );

  // Get all pages the current user can access
  const getAccessiblePages = useCallback((): string[] => {
    if (!user) return [];

    // Admins can access all pages
    if (isAdmin) {
      return accessRules.map((r) => r.page_path);
    }

    return accessRules
      .filter((rule) => {
        if (rule.is_public) return true;
        return rule.required_roles.some((role) => userRoles.includes(role));
      })
      .map((r) => r.page_path);
  }, [user, isAdmin, userRoles, accessRules]);

  // Get all admin sections the current user can access
  const getAccessibleSections = useCallback((): string[] => {
    if (!user) return [];

    // Admins can access all sections
    if (isAdmin) {
      return accessRules
        .filter((r) => r.admin_section_id)
        .map((r) => r.admin_section_id!);
    }

    return accessRules
      .filter((rule) => {
        if (!rule.admin_section_id) return false;
        if (rule.is_public) return true;
        return rule.required_roles.some((role) => userRoles.includes(role));
      })
      .map((r) => r.admin_section_id!);
  }, [user, isAdmin, userRoles, accessRules]);

  // Log access attempt
  const logAccess = async (
    pagePath: string,
    granted: boolean,
    adminSectionId?: string
  ) => {
    if (!user) return;

    try {
      await supabase.from('page_access_logs').insert({
        user_id: user.id,
        page_path: pagePath,
        admin_section_id: adminSectionId || null,
        access_granted: granted,
        user_roles: userRoles.map((r) => r.toString()),
      });
    } catch (error) {
      console.error('Error logging page access:', error);
    }
  };

  // Admin functions to manage access rules
  const createAccessRule = async (rule: Omit<PageAccessRule, 'id' | 'created_at' | 'updated_at'>) => {
    if (!isAdmin) throw new Error('Only admins can create access rules');

    const { data, error } = await supabase
      .from('page_access_rules')
      .insert(rule)
      .select()
      .single();

    if (error) throw error;
    await loadAccessRules();
    return data;
  };

  const updateAccessRule = async (id: string, updates: Partial<PageAccessRule>) => {
    if (!isAdmin) throw new Error('Only admins can update access rules');

    const { data, error } = await supabase
      .from('page_access_rules')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    await loadAccessRules();
    return data;
  };

  const deleteAccessRule = async (id: string) => {
    if (!isAdmin) throw new Error('Only admins can delete access rules');

    const { error } = await supabase
      .from('page_access_rules')
      .delete()
      .eq('id', id);

    if (error) throw error;
    await loadAccessRules();
  };

  // Get access logs (admin only)
  const getAccessLogs = async (limit = 100) => {
    if (!isAdmin) throw new Error('Only admins can view access logs');

    const { data, error } = await supabase
      .from('page_access_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data as PageAccessLog[];
  };

  return {
    accessRules,
    loading: loading || rolesLoading,
    checkAccess,
    getAccessiblePages,
    getAccessibleSections,
    logAccess,
    createAccessRule,
    updateAccessRule,
    deleteAccessRule,
    getAccessLogs,
    refetch: loadAccessRules,
  };
}
