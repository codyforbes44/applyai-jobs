-- SIGINT Collection & Analysis schema

-- 1) Tables
create table if not exists public.sigint_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  source_type text not null, -- manual_upload | webhook | other
  description text,
  settings jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_by uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sigint_events (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references public.sigint_sources(id) on delete set null,
  captured_at timestamptz not null default now(),
  severity text not null default 'info',
  category text,
  tags text[],
  raw_payload jsonb not null default '{}'::jsonb,
  normalized text,
  entities jsonb not null default '[]'::jsonb,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sigint_entities (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.sigint_events(id) on delete cascade,
  entity_type text not null,
  entity_value text not null,
  confidence numeric,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.sigint_analysis (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.sigint_events(id) on delete cascade,
  risk_score integer,
  summary text,
  findings jsonb not null default '[]'::jsonb,
  status text not null default 'completed',
  created_at timestamptz not null default now()
);

create table if not exists public.sigint_rules (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  pattern jsonb not null default '{}'::jsonb,
  severity text not null default 'medium',
  is_active boolean not null default true,
  created_by uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sigint_alerts (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.sigint_events(id) on delete cascade,
  rule_id uuid references public.sigint_rules(id) on delete set null,
  level text not null default 'info',
  message text not null,
  created_at timestamptz not null default now(),
  acknowledged_by uuid,
  acknowledged_at timestamptz
);

-- 2) RLS
alter table public.sigint_sources enable row level security;
alter table public.sigint_events enable row level security;
alter table public.sigint_entities enable row level security;
alter table public.sigint_analysis enable row level security;
alter table public.sigint_rules enable row level security;
alter table public.sigint_alerts enable row level security;

-- Admin/HR manage everything
create policy if not exists "Admin HR manage sigint_sources" on public.sigint_sources for all using (has_role('admin') or has_role('hr')) with check (has_role('admin') or has_role('hr'));
create policy if not exists "Admin HR manage sigint_events" on public.sigint_events for all using (has_role('admin') or has_role('hr')) with check (has_role('admin') or has_role('hr'));
create policy if not exists "Admin HR manage sigint_entities" on public.sigint_entities for all using (has_role('admin') or has_role('hr')) with check (has_role('admin') or has_role('hr'));
create policy if not exists "Admin HR manage sigint_analysis" on public.sigint_analysis for all using (has_role('admin') or has_role('hr')) with check (has_role('admin') or has_role('hr'));
create policy if not exists "Admin HR manage sigint_rules" on public.sigint_rules for all using (has_role('admin') or has_role('hr')) with check (has_role('admin') or has_role('hr'));
create policy if not exists "Admin HR manage sigint_alerts" on public.sigint_alerts for all using (has_role('admin') or has_role('hr')) with check (has_role('admin') or has_role('hr'));

-- Creators can read their own data
create policy if not exists "Creators read own sigint_sources" on public.sigint_sources for select using (auth.uid() = created_by);
create policy if not exists "Creators read own sigint_events" on public.sigint_events for select using (auth.uid() = created_by);
create policy if not exists "Creators read own sigint_rules" on public.sigint_rules for select using (auth.uid() = created_by);
create policy if not exists "Creators read own sigint_analysis" on public.sigint_analysis for select using (
  exists (select 1 from public.sigint_events e where e.id = event_id and e.created_by = auth.uid())
);
create policy if not exists "Creators read own sigint_entities" on public.sigint_entities for select using (
  exists (select 1 from public.sigint_events e where e.id = event_id and e.created_by = auth.uid())
);
create policy if not exists "Creators read own sigint_alerts" on public.sigint_alerts for select using (
  exists (
    select 1 
    from public.sigint_events e 
    left join public.sigint_rules r on r.id = rule_id
    where e.id = event_id and (e.created_by = auth.uid() or r.created_by = auth.uid())
  )
);

-- 3) Triggers for updated_at
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_sigint_sources_updated
  before update on public.sigint_sources
  for each row execute function public.update_updated_at_column();

create trigger trg_sigint_events_updated
  before update on public.sigint_events
  for each row execute function public.update_updated_at_column();

create trigger trg_sigint_rules_updated
  before update on public.sigint_rules
  for each row execute function public.update_updated_at_column();