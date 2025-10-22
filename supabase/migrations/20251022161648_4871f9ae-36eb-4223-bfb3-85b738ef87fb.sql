-- ================================================================
-- Phase 5: Consolidate has_role Database Functions (FINAL)
-- ================================================================
-- This migration standardizes and documents the has_role function variants
-- while maintaining backward compatibility with existing RLS policies.
--
-- NO STRUCTURAL CHANGES - only adding documentation and ensuring
-- consistent implementation across both function overloads
-- ================================================================

-- ================================================================
-- Variant 1: Check current authenticated user's role
-- ================================================================
-- Most commonly used in RLS policies
-- Accepts text parameter and casts to app_role enum internally
-- ================================================================
CREATE OR REPLACE FUNCTION public.has_role(required_role text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = auth.uid()
      AND role = required_role::app_role
  );
$$;

COMMENT ON FUNCTION public.has_role(text) IS 
  'Check if the current authenticated user has the specified role. '
  'Used primarily in RLS policies. '
  'Example: has_role(''admin'') or has_role(''hr'')';

-- ================================================================
-- Variant 2: Check any specific user's role (explicit user_id)
-- ================================================================
-- Used in admin functions and when checking another user's role
-- Takes app_role enum directly for type safety
-- IMPORTANT: Parameter name MUST remain "user_id" for compatibility
-- ================================================================
CREATE OR REPLACE FUNCTION public.has_role(user_id uuid, required_role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE public.user_roles.user_id = $1
      AND role = $2
  );
$$;

COMMENT ON FUNCTION public.has_role(uuid, app_role) IS 
  'Check if a specific user has the specified role. '
  'Used when you need to check another user''s permissions. '
  'Example: has_role(some_user_id, ''admin''::app_role)';

-- ================================================================
-- Grant execute permissions to authenticated users
-- ================================================================
GRANT EXECUTE ON FUNCTION public.has_role(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated;

-- ================================================================
-- DOCUMENTATION: Function Overload Pattern
-- ================================================================
-- PostgreSQL supports function overloading - same function name with
-- different parameter signatures. Both variants are valid and serve
-- different use cases:
--
-- Variant 1: has_role(text)
--   - For checking CURRENT user's role
--   - Implicit auth.uid() usage
--   - Accepts text, converts to app_role internally
--   - Example: has_role('admin')
--
-- Variant 2: has_role(uuid, app_role)
--   - For checking ANY user's role
--   - Explicit user_id parameter
--   - Type-safe with app_role enum
--   - Example: has_role(some_user_id, 'admin'::app_role)
--
-- Both are SECURITY DEFINER to bypass RLS recursion on user_roles table
-- ================================================================