-- ════════════════════════════════════════════════════════════════
-- SocialFlow — Module Prospection / Cold Mailing
-- Domaines cloisonnés · warm-up · campagnes · CRM · classification IA
-- ════════════════════════════════════════════════════════════════

-- ── Enums ─────────────────────────────────────────────────────────
create type dmarc_policy as enum ('none', 'quarantine', 'reject');
create type prospect_source as enum ('apollo', 'google_maps', 'linkedin', 'manuel');
create type prospect_status as enum (
  'nouveau', 'contacte', 'repondu', 'rdv_pris', 'audit_realise', 'client_signe', 'archive'
);
create type reply_classification as enum ('interesse', 'a_rappeler', 'refus', 'hors_cible');
create type outbound_status as enum ('queued', 'sent', 'delivered', 'opened', 'replied', 'bounced', 'spam', 'failed');
create type campaign_status as enum ('draft', 'active', 'paused', 'finished');
create type task_kind as enum ('tache', 'rappel');

-- ── Domaines de prospection ───────────────────────────────────────
-- Règle n°1 : jamais le domaine principal (site/signature/facturation)
-- pour la prospection — uniquement des domaines secondaires cloisonnés.
create table public.mail_domains (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  domain text not null,
  is_primary boolean not null default false, -- true = domaine vitrine, exclu des envois
  spf_valid boolean not null default false,
  dkim_valid boolean not null default false,
  dmarc_policy dmarc_policy not null default 'none', -- p=none → p=quarantine après 30 jours
  dmarc_since timestamptz,
  tracking_subdomains text[] not null default '{}',  -- track. / mail. / link.
  health_score int not null default 0,               -- 0-100 (Mailreach Domain Health)
  created_at timestamptz not null default now(),
  unique (workspace_id, domain)
);

-- ── Boîtes email (Google Workspace) ───────────────────────────────
create table public.mailboxes (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  domain_id uuid not null references public.mail_domains(id) on delete cascade,
  email text not null,
  display_name text not null default '',
  provider text not null default 'google_workspace',
  warmup_started_at timestamptz,                 -- début du warm-up Mailreach
  warmup_enabled boolean not null default true,  -- Mailreach permanent
  daily_quota_override int,                      -- sinon calculé par la rampe
  inbox_rate numeric not null default 0,         -- % Mailreach (objectif > 90)
  spam_rate numeric not null default 0,
  sent_today int not null default 0,
  sent_today_date date not null default current_date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (workspace_id, email)
);

-- ── Segments ICP (Apollo) ─────────────────────────────────────────
create table public.icp_segments (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,                            -- Industrie, Transport, Logistique, Agro
  country text not null default 'France',
  employees_min int not null default 10,
  employees_max int not null default 500,
  job_titles text[] not null default '{}',       -- CEO, Founder, DG, DAF, Achats, Maintenance
  created_at timestamptz not null default now()
);

-- ── Prospects (CRM) ───────────────────────────────────────────────
create table public.prospects (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  segment_id uuid references public.icp_segments(id) on delete set null,
  company text not null,
  contact_name text not null default '',
  job_title text,
  email text not null,
  phone text,
  status prospect_status not null default 'nouveau',
  source prospect_source not null default 'apollo',
  email_verified boolean not null default false, -- vérification avant import CRM
  last_contacted_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  unique (workspace_id, email)
);

create index idx_prospects_pipeline on public.prospects (workspace_id, status);

-- ── Blacklist (refus / désinscriptions) ───────────────────────────
create table public.email_blacklist (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  email text not null,
  reason text not null default 'refus',
  created_at timestamptz not null default now(),
  primary key (workspace_id, email)
);

-- ── Campagnes & séquences ─────────────────────────────────────────
create table public.campaigns (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  segment_id uuid references public.icp_segments(id) on delete set null,
  name text not null,
  status campaign_status not null default 'draft',
  daily_limit int not null default 200,          -- montée en charge : 200 → 400 → 600
  timezone text not null default 'Europe/Paris',
  created_at timestamptz not null default now()
);

create table public.campaign_steps (
  id uuid primary key default uuid_generate_v4(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  position int not null,                         -- étape 1, relance 1, relance 2…
  delay_days int not null default 0,             -- délai après l'étape précédente
  subject text not null,
  body text not null,                            -- variables {{prenom}} {{societe}}…
  unique (campaign_id, position)
);

-- ── Emails sortants ───────────────────────────────────────────────
create table public.outbound_emails (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  campaign_id uuid references public.campaigns(id) on delete set null,
  step_id uuid references public.campaign_steps(id) on delete set null,
  prospect_id uuid not null references public.prospects(id) on delete cascade,
  mailbox_id uuid not null references public.mailboxes(id) on delete cascade,
  scheduled_at timestamptz not null,
  sent_at timestamptz,
  status outbound_status not null default 'queued',
  mailjet_message_id text,
  error text,
  created_at timestamptz not null default now()
);

create index idx_outbound_due
  on public.outbound_emails (scheduled_at)
  where status = 'queued';

-- ── Réponses entrantes + classification IA ────────────────────────
create table public.email_replies (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  prospect_id uuid references public.prospects(id) on delete set null,
  outbound_email_id uuid references public.outbound_emails(id) on delete set null,
  from_email text not null,
  subject text,
  body text not null default '',
  classification reply_classification,
  classification_confidence numeric,
  classified_by text not null default 'ai',      -- ai | human
  suggested_reply text,                          -- rédaction assistée (OpenAI)
  received_at timestamptz not null default now()
);

-- ── Tâches CRM (Intéressé → tâche, À rappeler → rappel) ──────────
create table public.crm_tasks (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  prospect_id uuid not null references public.prospects(id) on delete cascade,
  kind task_kind not null default 'tache',
  title text not null,
  due_at timestamptz,
  is_done boolean not null default false,
  created_at timestamptz not null default now()
);

-- ── Statistiques de délivrabilité (quotidiennes) ─────────────────
create table public.deliverability_stats (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  mailbox_id uuid not null references public.mailboxes(id) on delete cascade,
  date date not null default current_date,
  sent int not null default 0,
  delivered int not null default 0,
  bounced int not null default 0,
  spam int not null default 0,
  opened int not null default 0,
  replied int not null default 0,
  inbox_rate numeric,                            -- relevé Mailreach du jour
  unique (mailbox_id, date)
);

-- ════════════════════════════════════════════════════════════════
-- RLS — même isolation stricte par workspace que le reste de l'app
-- ════════════════════════════════════════════════════════════════
alter table public.mail_domains enable row level security;
alter table public.mailboxes enable row level security;
alter table public.icp_segments enable row level security;
alter table public.prospects enable row level security;
alter table public.email_blacklist enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_steps enable row level security;
alter table public.outbound_emails enable row level security;
alter table public.email_replies enable row level security;
alter table public.crm_tasks enable row level security;
alter table public.deliverability_stats enable row level security;

create policy "mail_domains: workspace" on public.mail_domains
  for all using (public.is_workspace_member(workspace_id));
create policy "mailboxes: workspace" on public.mailboxes
  for all using (public.is_workspace_member(workspace_id));
create policy "icp_segments: workspace" on public.icp_segments
  for all using (public.is_workspace_member(workspace_id));
create policy "prospects: workspace" on public.prospects
  for all using (public.is_workspace_member(workspace_id));
create policy "email_blacklist: workspace" on public.email_blacklist
  for all using (public.is_workspace_member(workspace_id));
create policy "campaigns: workspace" on public.campaigns
  for all using (public.is_workspace_member(workspace_id));
create policy "campaign_steps: workspace" on public.campaign_steps
  for all using (public.is_workspace_member(workspace_id));
create policy "outbound_emails: workspace" on public.outbound_emails
  for all using (public.is_workspace_member(workspace_id));
create policy "email_replies: workspace" on public.email_replies
  for all using (public.is_workspace_member(workspace_id));
create policy "crm_tasks: workspace" on public.crm_tasks
  for all using (public.is_workspace_member(workspace_id));
create policy "deliverability_stats: workspace" on public.deliverability_stats
  for select using (public.is_workspace_member(workspace_id));
