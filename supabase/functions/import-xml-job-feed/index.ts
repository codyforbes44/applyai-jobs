import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.54.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface FieldMapping {
  [key: string]: string; // Maps XML field path to job table column
}

interface XmlJobFeed {
  id: string;
  feed_url: string;
  field_mappings: FieldMapping;
  company_id: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get request body
    const { feedId, testMode = false } = await req.json();

    if (!feedId) {
      throw new Error('Feed ID is required');
    }

    console.log(`Starting XML import for feed: ${feedId}`);

    // Fetch feed configuration
    const { data: feed, error: feedError } = await supabaseClient
      .from('xml_job_feeds')
      .select('*')
      .eq('id', feedId)
      .single();

    if (feedError || !feed) {
      throw new Error(`Feed not found: ${feedError?.message}`);
    }

    if (!feed.is_active) {
      throw new Error('Feed is not active');
    }

    console.log(`Fetching XML from: ${feed.feed_url}`);

    // Fetch XML from feed URL
    const xmlResponse = await fetch(feed.feed_url);
    if (!xmlResponse.ok) {
      throw new Error(`Failed to fetch XML: ${xmlResponse.statusText}`);
    }

    const xmlText = await xmlResponse.text();
    console.log(`Fetched XML, length: ${xmlText.length}`);

    // Parse XML
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, 'text/xml');

    // Check for parsing errors
    const parserError = xmlDoc.querySelector('parsererror');
    if (parserError) {
      throw new Error(`XML parsing error: ${parserError.textContent}`);
    }

    // Extract job nodes (assuming jobs are in a <job> or <item> element)
    const jobElements = xmlDoc.querySelectorAll('job, item, position, vacancy');
    console.log(`Found ${jobElements.length} job elements`);

    if (jobElements.length === 0) {
      throw new Error('No job elements found in XML. Check field mappings configuration.');
    }

    const jobs = [];
    const errors = [];

    // Process each job element
    for (let i = 0; i < jobElements.length; i++) {
      try {
        const jobElement = jobElements[i];
        const jobData: any = {
          company: '', // Will be mapped
          title: '',
          description: '',
          location: '',
          job_type: 'full-time',
          requirements: [],
          benefits: [],
          status: 'active',
        };

        // Apply field mappings
        const mappings = feed.field_mappings as FieldMapping;
        
        for (const [jobField, xmlPath] of Object.entries(mappings)) {
          try {
            let value = getXmlValue(jobElement, xmlPath);
            
            // Handle array fields (requirements, benefits)
            if ((jobField === 'requirements' || jobField === 'benefits') && value) {
              // Split by common delimiters if it's a string
              if (typeof value === 'string') {
                value = value.split(/[;\n]/).map((v: string) => v.trim()).filter((v: string) => v.length > 0);
              } else if (!Array.isArray(value)) {
                value = [value];
              }
            }
            
            jobData[jobField] = value || jobData[jobField];
          } catch (err) {
            console.error(`Error mapping field ${jobField}:`, err);
          }
        }

        // Validate required fields
        if (!jobData.title || !jobData.company) {
          errors.push(`Job ${i + 1}: Missing required fields (title or company)`);
          continue;
        }

        jobs.push(jobData);
      } catch (err) {
        errors.push(`Job ${i + 1}: ${err.message}`);
      }
    }

    console.log(`Processed ${jobs.length} jobs with ${errors.length} errors`);

    let jobsImported = 0;

    // Insert jobs into database (unless test mode)
    if (!testMode && jobs.length > 0) {
      const { data: insertedJobs, error: insertError } = await supabaseClient
        .from('jobs')
        .insert(jobs)
        .select();

      if (insertError) {
        console.error('Insert error:', insertError);
        throw new Error(`Failed to insert jobs: ${insertError.message}`);
      }

      jobsImported = insertedJobs?.length || 0;

      // Update feed stats
      await supabaseClient
        .from('xml_job_feeds')
        .update({
          last_sync_at: new Date().toISOString(),
          last_sync_status: 'success',
          last_sync_error: null,
          jobs_imported: feed.jobs_imported + jobsImported,
        })
        .eq('id', feedId);
    }

    return new Response(
      JSON.stringify({
        success: true,
        jobs_found: jobElements.length,
        jobs_processed: jobs.length,
        jobs_imported: jobsImported,
        errors: errors.length > 0 ? errors.slice(0, 10) : undefined, // Limit errors shown
        message: testMode 
          ? `Test mode: Found ${jobs.length} valid jobs` 
          : `Successfully imported ${jobsImported} jobs`,
        sample_job: jobs.length > 0 ? jobs[0] : null,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('XML import error:', error);

    // Update feed with error status if we have a feedId
    try {
      const { feedId } = await req.json();
      if (feedId) {
        const supabaseClient = createClient(
          Deno.env.get('SUPABASE_URL') ?? '',
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        );
        
        await supabaseClient
          .from('xml_job_feeds')
          .update({
            last_sync_at: new Date().toISOString(),
            last_sync_status: 'error',
            last_sync_error: error.message,
          })
          .eq('id', feedId);
      }
    } catch (updateError) {
      console.error('Failed to update feed error status:', updateError);
    }

    return new Response(
      JSON.stringify({
        success: false,
        message: error.message,
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

// Helper function to extract value from XML element using path notation
function getXmlValue(element: Element, path: string): string | null {
  // Support simple paths like "title" or nested "company/name"
  const parts = path.split('/');
  let current: Element | null = element;

  for (const part of parts) {
    if (!current) return null;

    // Check if it's an attribute (starts with @)
    if (part.startsWith('@')) {
      const attrName = part.substring(1);
      return current.getAttribute(attrName);
    }

    // Otherwise, look for child element
    const child = current.querySelector(part);
    if (!child) return null;
    current = child;
  }

  return current?.textContent?.trim() || null;
}
