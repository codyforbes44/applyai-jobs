import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.54.0';

/**
 * Create Supabase client with service role key
 * Use for admin operations and server-side logic
 */
export const createSupabaseClient = () => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase credentials');
  }
  
  return createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
};

/**
 * Create Supabase client with user authentication
 * Use for user-specific operations
 */
export const createAuthenticatedClient = (authHeader: string) => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY');
  
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase credentials');
  }
  
  return createClient(supabaseUrl, supabaseKey, {
    global: { 
      headers: { Authorization: authHeader } 
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
};
