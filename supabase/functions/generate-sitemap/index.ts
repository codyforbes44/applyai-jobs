import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SitemapUrl {
  loc: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
}

const generateSitemapXML = (urls: SitemapUrl[]): string => {
  const urlEntries = urls.map(url => {
    let entry = `  <url>\n    <loc>${url.loc}</loc>`;
    if (url.lastmod) entry += `\n    <lastmod>${url.lastmod}</lastmod>`;
    if (url.changefreq) entry += `\n    <changefreq>${url.changefreq}</changefreq>`;
    if (url.priority !== undefined) entry += `\n    <priority>${url.priority}</priority>`;
    entry += '\n  </url>';
    return entry;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const siteUrl = 'https://applyai.jobs';
    const urls: SitemapUrl[] = [];

    // Static pages with high priority
    const staticPages = [
      { path: '/', priority: 1.0, changefreq: 'daily' as const },
      { path: '/jobs', priority: 0.9, changefreq: 'hourly' as const },
      { path: '/features', priority: 0.8, changefreq: 'weekly' as const },
      { path: '/pricing', priority: 0.8, changefreq: 'weekly' as const },
      { path: '/comparison', priority: 0.7, changefreq: 'weekly' as const },
      { path: '/employer-partnership', priority: 0.7, changefreq: 'weekly' as const },
      { path: '/about', priority: 0.6, changefreq: 'monthly' as const },
      { path: '/contact', priority: 0.6, changefreq: 'monthly' as const },
      { path: '/help-center', priority: 0.6, changefreq: 'weekly' as const }
    ];

    staticPages.forEach(page => {
      urls.push({
        loc: `${siteUrl}${page.path}`,
        lastmod: new Date().toISOString().split('T')[0],
        changefreq: page.changefreq,
        priority: page.priority
      });
    });

    // Fetch active jobs
    const { data: jobs, error: jobsError } = await supabase
      .from('jobs')
      .select('id, title, created_at, updated_at')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(1000);

    if (jobsError) {
      console.error('Error fetching jobs:', jobsError);
    } else if (jobs) {
      jobs.forEach(job => {
        const slug = job.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        urls.push({
          loc: `${siteUrl}/jobs/${job.id}/${slug}`,
          lastmod: job.updated_at || job.created_at,
          changefreq: 'daily',
          priority: 0.8
        });
      });
    }

    // Generate XML
    const sitemap = generateSitemapXML(urls);

    console.log(`Generated sitemap with ${urls.length} URLs`);

    return new Response(sitemap, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600'
      }
    });

  } catch (error) {
    console.error('Error generating sitemap:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
