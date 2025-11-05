import { createAuthenticatedClient } from './supabase-client.ts';
import { corsHeaders } from './cors.ts';

export interface AuthResult {
  error: Response | null;
  user: any;
}

/**
 * Verify authentication token and return user
 */
export const verifyAuth = async (req: Request): Promise<AuthResult> => {
  const authHeader = req.headers.get('Authorization');
  
  if (!authHeader) {
    return {
      error: new Response(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      ),
      user: null
    };
  }
  
  try {
    const supabase = createAuthenticatedClient(authHeader);
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error || !user) {
      return {
        error: new Response(
          JSON.stringify({ error: 'Invalid authentication token' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        ),
        user: null
      };
    }
    
    return { error: null, user };
  } catch (error) {
    console.error('Auth verification error:', error);
    return {
      error: new Response(
        JSON.stringify({ error: 'Authentication failed' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      ),
      user: null
    };
  }
};
