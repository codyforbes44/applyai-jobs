
import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ATSProvider {
  greenhouse: () => Promise<any>;
  lever: () => Promise<any>;
  workday: () => Promise<any>;
  smartrecruiters: () => Promise<any>;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    const { integration_id } = await req.json();

    // Get integration details
    const { data: integration, error: integrationError } = await supabaseClient
      .from('ats_integrations')
      .select('*')
      .eq('id', integration_id)
      .single();

    if (integrationError || !integration) {
      throw new Error('Integration not found');
    }

    // Update sync status to syncing
    await supabaseClient
      .from('ats_integrations')
      .update({ sync_status: 'syncing' })
      .eq('id', integration_id);

    let syncResult;

    // Handle different ATS providers
    switch (integration.ats_provider) {
      case 'greenhouse':
        syncResult = await syncGreenhouse(integration);
        break;
      case 'lever':
        syncResult = await syncLever(integration);
        break;
      case 'workday':
        syncResult = await syncWorkday(integration);
        break;
      case 'smartrecruiters':
        syncResult = await syncSmartRecruiters(integration);
        break;
      default:
        throw new Error(`Unsupported ATS provider: ${integration.ats_provider}`);
    }

    // Update integration with sync results
    await supabaseClient
      .from('ats_integrations')
      .update({
        sync_status: 'active',
        last_sync: new Date().toISOString(),
        mapping_config: {
          ...integration.mapping_config,
          last_sync_result: syncResult
        }
      })
      .eq('id', integration_id);

    return new Response(
      JSON.stringify({ 
        success: true, 
        synced_jobs: syncResult.jobs_count || 0,
        synced_candidates: syncResult.candidates_count || 0 
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    );

  } catch (error) {
    console.error('ATS Sync Error:', error);
    
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Failed to sync ATS data' 
      }),
      { 
        status: 400,
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    );
  }
});

async function syncGreenhouse(integration: any) {
  const apiKey = integration.mapping_config.api_key;
  const baseUrl = integration.mapping_config.base_url || 'https://harvest.greenhouse.io/v1';

  // Fetch jobs from Greenhouse
  const jobsResponse = await fetch(`${baseUrl}/jobs`, {
    headers: {
      'Authorization': `Basic ${btoa(apiKey + ':')}`,
      'Content-Type': 'application/json'
    }
  });

  if (!jobsResponse.ok) {
    throw new Error(`Greenhouse API error: ${jobsResponse.status}`);
  }

  const jobs = await jobsResponse.json();
  
  // Transform and sync jobs (simplified example)
  const syncedJobs = jobs.slice(0, 10); // Limit for demo
  
  return {
    jobs_count: syncedJobs.length,
    candidates_count: 0,
    last_sync: new Date().toISOString()
  };
}

async function syncLever(integration: any) {
  const apiKey = integration.mapping_config.api_key;
  
  const response = await fetch(`https://api.lever.co/v1/postings`, {
    headers: {
      'Authorization': `Basic ${btoa(apiKey + ':')}`,
      'Content-Type': 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`Lever API error: ${response.status}`);
  }

  const data = await response.json();
  
  return {
    jobs_count: data.data?.length || 0,
    candidates_count: 0,
    last_sync: new Date().toISOString()
  };
}

async function syncWorkday(integration: any) {
  // Workday integration would require more complex authentication
  // This is a simplified placeholder
  return {
    jobs_count: 0,
    candidates_count: 0,
    last_sync: new Date().toISOString(),
    note: 'Workday sync requires custom implementation'
  };
}

async function syncSmartRecruiters(integration: any) {
  const apiKey = integration.mapping_config.api_key;
  const companyId = integration.mapping_config.company_id;
  
  const response = await fetch(`https://api.smartrecruiters.com/v1/companies/${companyId}/postings`, {
    headers: {
      'X-SmartToken': apiKey,
      'Content-Type': 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`SmartRecruiters API error: ${response.status}`);
  }

  const data = await response.json();
  
  return {
    jobs_count: data.content?.length || 0,
    candidates_count: 0,
    last_sync: new Date().toISOString()
  };
}
