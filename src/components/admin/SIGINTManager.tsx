import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useUserRoles } from "@/hooks/useUserRoles";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ResponsiveContainer, ResponsiveGrid } from "@/components/ui/responsive";

const sb = supabase as any;
import { ShieldAlert, Upload, ListFilter, AlertTriangle } from "lucide-react";
function extractEntities(text: string) {
  const entities: Array<{
    type: string;
    value: string;
    confidence: number;
  }> = [];
  const ipRegex = /\b(?:(?:2[0-4]\d|25[0-5]|1?\d?\d)\.){3}(?:2[0-4]\d|25[0-5]|1?\d?\d)\b/g;
  const emailRegex = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  const ips = text.match(ipRegex) || [];
  const emails = text.match(emailRegex) || [];
  ips.forEach(ip => entities.push({
    type: 'ip',
    value: ip,
    confidence: 0.9
  }));
  emails.forEach(e => entities.push({
    type: 'email',
    value: e,
    confidence: 0.85
  }));
  return entities;
}
function scoreRisk(severity: string, entityCount: number) {
  const base = {
    info: 20,
    low: 35,
    medium: 60,
    high: 85,
    critical: 95
  } as Record<string, number>;
  const b = base[severity] ?? 20;
  return Math.min(100, b + Math.min(15, entityCount * 5));
}
export default function SIGINTManager() {
  const {
    user
  } = useAuth();
  const { hasAnyRole, loading: rolesLoading } = useUserRoles();
  const isAdmin = hasAnyRole(['admin', 'hr']);
  const qc = useQueryClient();
  const [sourceName, setSourceName] = useState("Manual Uploads");
  const [sourceType, setSourceType] = useState("manual_upload");
  const [severity, setSeverity] = useState("medium");
  const [category, setCategory] = useState("general");
  const [tags, setTags] = useState("");
  const [payloadText, setPayloadText] = useState("");
  const {
    data: events
  } = useQuery({
    queryKey: ['sigint_events'],
    queryFn: async () => {
      const {
        data,
        error
      } = await sb.from('sigint_events').select('*').order('captured_at', {
        ascending: false
      }).limit(25);
      if (error) throw error;
      return data || [];
    },
    enabled: !!user && isAdmin
  });
  const ingest = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('You must be signed in.');
      // Ensure source exists or create
      const {
        data: existingSource
      } = await sb.from('sigint_sources').select('id').eq('name', sourceName).eq('created_by', user.id).maybeSingle();
      let sourceId = existingSource?.id as string | undefined;
      if (!sourceId) {
        const {
          data: created,
          error: createErr
        } = await sb.from('sigint_sources').insert({
          name: sourceName,
          source_type: sourceType,
          created_by: user.id,
          description: 'Local uploads'
        }).select('id').single();
        if (createErr) throw createErr;
        sourceId = created.id;
      }
      let raw: any;
      try {
        raw = JSON.parse(payloadText);
      } catch {
        raw = {
          raw: payloadText
        };
      }
      const textForExtraction = typeof raw === 'string' ? raw : JSON.stringify(raw);
      const found = extractEntities(textForExtraction);
      const risk = scoreRisk(severity, found.length);
      const {
        data: ev,
        error: evErr
      } = await sb.from('sigint_events').insert({
        source_id: sourceId,
        severity,
        category,
        tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : null,
        raw_payload: raw,
        normalized: textForExtraction.slice(0, 5000),
        entities: found,
        created_by: user.id
      }).select('id').single();
      if (evErr) throw evErr;
      const {
        error: aErr
      } = await sb.from('sigint_analysis').insert({
        event_id: ev.id,
        risk_score: risk,
        summary: `Auto-analysis: ${found.length} entities extracted, severity ${severity}`,
        findings: found,
        status: 'completed'
      });
      if (aErr) throw aErr;
    },
    onSuccess: () => {
      toast.success('SIGINT event ingested and analyzed');
      setPayloadText('');
      qc.invalidateQueries({
        queryKey: ['sigint_events']
      });
    },
    onError: (e: any) => {
      toast.error(e?.message || 'Failed to ingest event');
    }
  });
  if (rolesLoading) {
    return (
      <ResponsiveContainer maxWidth="xl" padding="md" className="py-6 sm:py-8">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32 mb-2" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>
      </ResponsiveContainer>
    );
  }
  if (!isAdmin) {
    return (
      <ResponsiveContainer maxWidth="xl" padding="md" className="py-6 sm:py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ShieldAlert className="h-5 w-5" /> Restricted</CardTitle>
            <CardDescription>Only admins or HR can access SIGINT.</CardDescription>
          </CardHeader>
        </Card>
      </ResponsiveContainer>
    );
  }
  return (
    <ResponsiveContainer maxWidth="xl" padding="md" className="py-6 sm:py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">SIGINT Collection & Analysis</h1>
        <p className="text-muted-foreground text-sm sm:text-base">Ingest signals, auto-extract entities, and compute risk.</p>
      </div>

      <Tabs defaultValue="ingest" className="space-y-4 sm:space-y-6">
        <TabsList className="grid grid-cols-3 w-full min-h-[44px]">
          <TabsTrigger value="ingest" className="min-h-[44px]">Ingest</TabsTrigger>
          <TabsTrigger value="events" className="min-h-[44px]">Recent Events</TabsTrigger>
          <TabsTrigger value="notes" className="min-h-[44px]">Notes</TabsTrigger>
        </TabsList>

        <TabsContent value="ingest">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Upload className="h-5 w-5" /> Ingest Event</CardTitle>
              <CardDescription>Paste JSON or text. We will parse, extract entities, and score risk.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ResponsiveGrid cols={{ mobile: 1, tabletLandscape: 3 }} gap="sm">
                <div>
                  <label className="text-sm font-medium">Source Name</label>
                  <Input value={sourceName} onChange={e => setSourceName(e.target.value)} placeholder="Manual Uploads" />
                </div>
                <div>
                  <label className="text-sm font-medium">Source Type</label>
                  <Input value={sourceType} onChange={e => setSourceType(e.target.value)} placeholder="manual_upload" />
                </div>
                <div>
                  <label className="text-sm font-medium">Severity</label>
                  <Input value={severity} onChange={e => setSeverity(e.target.value)} placeholder="medium" />
                </div>
                <div>
                  <label className="text-sm font-medium">Category</label>
                  <Input value={category} onChange={e => setCategory(e.target.value)} placeholder="general" />
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium">Tags (comma-separated)</label>
                  <Input value={tags} onChange={e => setTags(e.target.value)} placeholder="network, phishing" />
                </div>
              </ResponsiveGrid>
              <div>
                <label className="text-sm font-medium">Payload</label>
                <Textarea value={payloadText} onChange={e => setPayloadText(e.target.value)} placeholder='{"event":"..."} or free text' rows={10} />
              </div>
              <div className="flex justify-end">
                <Button onClick={() => ingest.mutate()} disabled={ingest.isPending} className="min-h-[44px]">
                  {ingest.isPending ? 'Ingesting...' : 'Ingest & Analyze'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><ListFilter className="h-5 w-5" /> Recent Events</CardTitle>
              <CardDescription>Last 25 ingested events</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!events || events.length === 0 ? <div className="text-sm text-muted-foreground">No events yet.</div> : <div className="space-y-3">
                  {events.map((ev: any) => <div key={ev.id} className="p-3 border rounded-md">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">{ev.severity}</Badge>
                          <span className="text-sm font-medium">{ev.category || 'uncategorized'}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">{new Date(ev.captured_at).toLocaleString()}</span>
                      </div>
                      <Separator className="my-2" />
                      <div className="text-sm line-clamp-3 break-words">
                        {ev.normalized || JSON.stringify(ev.raw_payload).slice(0, 300)}
                      </div>
                      {Array.isArray(ev.entities) && ev.entities.length > 0 && <div className="flex flex-wrap gap-1 mt-2">
                          {ev.entities.slice(0, 6).map((en: any, idx: number) => <Badge key={idx} variant="outline">{en.type}:{en.value}</Badge>)}
                        </div>}
                    </div>)}
                </div>}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5" /> Usage</CardTitle>
              <CardDescription>Paste logs, emails, or IOC lists. We’ll extract IPs and emails and compute a risk score.</CardDescription>
            </CardHeader>
          </Card>
        </TabsContent>
      </Tabs>
    </ResponsiveContainer>
  );
}