import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Delete anonymous applications older than 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    console.log(`Cleaning up anonymous applications older than ${sevenDaysAgo}`);

    const { data, error } = await supabase
      .from('applications')
      .delete()
      .eq('is_anonymous', true)
      .lt('created_at', sevenDaysAgo)
      .select();

    if (error) {
      console.error('Cleanup error:', error);
      throw error;
    }

    const deletedCount = data?.length || 0;
    console.log(`Successfully cleaned up ${deletedCount} anonymous applications`);

    // Log the cleanup event
    await supabase
      .from('security_events')
      .insert({
        event_type: 'anonymous_applications_cleanup',
        event_details: {
          deleted_count: deletedCount,
          cleanup_date: new Date().toISOString(),
          threshold_date: sevenDaysAgo
        }
      });

    return new Response(
      JSON.stringify({ 
        success: true, 
        deleted: deletedCount,
        message: `Cleaned up ${deletedCount} anonymous applications`
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  } catch (error) {
    console.error('Cleanup exception:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
