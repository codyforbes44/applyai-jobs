import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Verify authentication
    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);

    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    // Verify admin role
    const { data: roleData } = await supabaseClient
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .single();

    if (!roleData) {
      throw new Error('Insufficient permissions');
    }

    const { reportType = 'on-demand', includeEvidence = false } = await req.json();

    // Determine report period
    const periodEnd = new Date();
    const periodStart = new Date();
    
    switch (reportType) {
      case 'daily':
        periodStart.setDate(periodStart.getDate() - 1);
        break;
      case 'weekly':
        periodStart.setDate(periodStart.getDate() - 7);
        break;
      case 'monthly':
        periodStart.setMonth(periodStart.getMonth() - 1);
        break;
      case 'annual':
        periodStart.setFullYear(periodStart.getFullYear() - 1);
        break;
      default:
        periodStart.setMonth(periodStart.getMonth() - 3); // 3 months for on-demand
    }

    // Get compliance status
    const { data: statusData } = await supabaseClient
      .rpc('get_soc2_compliance_status');

    const complianceStatus = statusData?.[0] || {};

    // Get all controls
    const { data: controls } = await supabaseClient
      .from('soc2_controls')
      .select('*');

    // Get audit events for the period
    const { data: auditEvents } = await supabaseClient
      .from('soc2_audit_events')
      .select('*')
      .gte('created_at', periodStart.toISOString())
      .lte('created_at', periodEnd.toISOString())
      .order('created_at', { ascending: false });

    // Analyze findings
    const findings: string[] = [];
    const recommendations: string[] = [];

    // Check for not implemented controls
    const notImplemented = controls?.filter(c => c.implementation_status === 'not_implemented') || [];
    if (notImplemented.length > 0) {
      findings.push(`${notImplemented.length} controls are not yet implemented`);
      recommendations.push('Prioritize implementation of missing controls');
    }

    // Check for failed audit events
    const failedEvents = auditEvents?.filter(e => e.status === 'failure') || [];
    if (failedEvents.length > 0) {
      findings.push(`${failedEvents.length} failed audit events in reporting period`);
      recommendations.push('Review and remediate failed audit events');
    }

    // Check for unverified controls
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    const unverified = controls?.filter(c => 
      !c.last_verified_at || new Date(c.last_verified_at) < threeMonthsAgo
    ) || [];
    
    if (unverified.length > 0) {
      findings.push(`${unverified.length} controls not verified in the last 3 months`);
      recommendations.push('Schedule regular control verification reviews');
    }

    // Analyze control categories
    const categoryStats: Record<string, any> = {};
    controls?.forEach(control => {
      if (!categoryStats[control.category]) {
        categoryStats[control.category] = {
          total: 0,
          implemented: 0,
          inProgress: 0,
          notImplemented: 0
        };
      }
      categoryStats[control.category].total++;
      if (control.implementation_status === 'implemented' || control.implementation_status === 'verified') {
        categoryStats[control.category].implemented++;
      } else if (control.implementation_status === 'in_progress') {
        categoryStats[control.category].inProgress++;
      } else {
        categoryStats[control.category].notImplemented++;
      }
    });

    // Build report data
    const reportData = {
      complianceStatus,
      categoryStats,
      controlsSummary: {
        total: controls?.length || 0,
        byStatus: {
          implemented: controls?.filter(c => c.implementation_status === 'implemented' || c.implementation_status === 'verified').length || 0,
          inProgress: controls?.filter(c => c.implementation_status === 'in_progress').length || 0,
          notImplemented: controls?.filter(c => c.implementation_status === 'not_implemented').length || 0
        },
        automated: controls?.filter(c => c.automated_check).length || 0
      },
      auditEventsSummary: {
        total: auditEvents?.length || 0,
        byStatus: {
          success: auditEvents?.filter(e => e.status === 'success').length || 0,
          warning: auditEvents?.filter(e => e.status === 'warning').length || 0,
          failure: auditEvents?.filter(e => e.status === 'failure').length || 0
        }
      },
      period: {
        start: periodStart.toISOString(),
        end: periodEnd.toISOString()
      }
    };

    // Store the report
    const { data: report, error: reportError } = await supabaseClient
      .from('soc2_reports')
      .insert({
        report_type: reportType,
        report_period_start: periodStart.toISOString(),
        report_period_end: periodEnd.toISOString(),
        generated_by: user.id,
        report_data: reportData,
        findings,
        recommendations,
        compliance_score: Math.round(complianceStatus.compliance_percentage || 0)
      })
      .select()
      .single();

    if (reportError) {
      throw reportError;
    }

    // Log the audit event
    await supabaseClient.rpc('log_soc2_audit_event', {
      p_event_type: 'compliance_report_generated',
      p_action: 'generate_report',
      p_status: 'success',
      p_details: { report_id: report.id, report_type: reportType }
    });

    return new Response(
      JSON.stringify({
        success: true,
        report: {
          id: report.id,
          ...reportData,
          findings,
          recommendations
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error generating compliance report:', error);
    return new Response(
      JSON.stringify({
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
