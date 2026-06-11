-- ════════════════════════════════════════════════════════════════
-- SocialFlow — Schéma initial multi-tenant
-- PostgreSQL / Supabase — isolation stricte par workspace (RLS)
-- ════════════════════════════════════════════════════════════════

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ── Enums ─────────────────────────────────────────────────────────
create type platform as enum ('linkedin', 'instagram');
create type post_status as enum ('draft', 'scheduled', 'queued', 'publishing', 'published', 'failed');
create type media_type as enum ('image', 'video');
create type member_role as enum ('owner', 'admin', 'editor', 'viewer');
create type instagram_format as enum ('feed', 'story', 'reel', 'carousel');
create type notification_channel as enum ('in_app', 'email', 'webhook');

-- ── Profils (extension de auth.users) ────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  timezone text not null default 'Europe/Paris',
  created_at timestamptz not null default now()
);

-- ── Workspaces (1 workspace = 1 organisation isolée) ─────────────
create table public.workspaces (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  plan text not null default 'free', -- free | pro | agency
  max_social_accounts int not null default 3,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role member_role not null default 'editor',
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

-- ── Comptes sociaux connectés ─────────────────────────────────────
create table public.social_accounts (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  platform platform not null,
  external_id text not null,          -- URN LinkedIn / IG business account id
  display_name text not null,
  username text,
  avatar_url text,
  account_kind text not null default 'page', -- page | profile | business | creator
  access_token_enc text not null,     -- chiffré AES-256-GCM côté application
  refresh_token_enc text,
  token_expires_at timestamptz,
  is_active boolean not null default true,
  connected_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  unique (workspace_id, platform, external_id)
);

-- ── Posts ─────────────────────────────────────────────────────────
create table public.posts (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  author_id uuid references public.profiles(id),
  content text not null default '',
  status post_status not null default 'draft',
  instagram_format instagram_format default 'feed',
  link_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.post_media (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null references public.posts(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  media_type media_type not null,
  storage_path text not null,         -- chemin Supabase Storage
  width int,
  height int,
  duration_seconds numeric,
  position int not null default 0,    -- ordre dans le carrousel
  created_at timestamptz not null default now()
);

-- ── Planification ─────────────────────────────────────────────────
create table public.scheduled_posts (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null references public.posts(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  social_account_id uuid not null references public.social_accounts(id) on delete cascade,
  scheduled_at timestamptz not null,
  timezone text not null default 'Europe/Paris',
  recurrence_rule text,               -- RRULE iCal : FREQ=WEEKLY;BYDAY=MO;BYHOUR=9
  status post_status not null default 'scheduled',
  attempts int not null default 0,
  last_error text,
  locked_at timestamptz,              -- verrou worker (anti double-publication)
  created_at timestamptz not null default now(),
  unique (post_id, social_account_id, scheduled_at)
);

create index idx_scheduled_due
  on public.scheduled_posts (scheduled_at)
  where status = 'scheduled';

create table public.published_posts (
  id uuid primary key default uuid_generate_v4(),
  scheduled_post_id uuid not null references public.scheduled_posts(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  platform platform not null,
  external_post_id text not null,     -- id du post côté plateforme
  permalink text,
  published_at timestamptz not null default now()
);

-- ── Hashtags & mentions ───────────────────────────────────────────
create table public.hashtags (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  tag text not null,
  usage_count int not null default 0,
  unique (workspace_id, tag)
);

create table public.post_hashtags (
  post_id uuid not null references public.posts(id) on delete cascade,
  hashtag_id uuid not null references public.hashtags(id) on delete cascade,
  primary key (post_id, hashtag_id)
);

create table public.mentions (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null references public.posts(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  platform platform not null,
  display_text text not null,         -- "@Tesla"
  resolved_external_id text,          -- URN LinkedIn / IG user id (null → fallback texte)
  is_resolved boolean not null default false,
  char_start int not null,
  char_end int not null
);

-- ── Analytics ─────────────────────────────────────────────────────
create table public.analytics (
  id uuid primary key default uuid_generate_v4(),
  published_post_id uuid not null references public.published_posts(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  platform platform not null,
  impressions int not null default 0,
  likes int not null default 0,
  comments int not null default 0,
  shares int not null default 0,
  clicks int not null default 0,
  collected_at timestamptz not null default now()
);

create index idx_analytics_workspace_time on public.analytics (workspace_id, collected_at);

-- ── Logs & notifications ─────────────────────────────────────────
create table public.logs (
  id bigint generated always as identity primary key,
  workspace_id uuid references public.workspaces(id) on delete cascade,
  actor_id uuid references public.profiles(id),
  event text not null,                -- post.published, token.refreshed, publish.failed…
  payload jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  channel notification_channel not null default 'in_app',
  title text not null,
  body text not null default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ── Générations IA ────────────────────────────────────────────────
create table public.ai_generations (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid references public.profiles(id),
  goal text not null,
  audience text,
  tone text,                          -- formal | casual | sales
  platform platform,
  output jsonb not null,              -- post structuré JSON
  created_at timestamptz not null default now()
);

-- ════════════════════════════════════════════════════════════════
-- Row Level Security — isolation stricte par workspace
-- ════════════════════════════════════════════════════════════════

create or replace function public.is_workspace_member(ws uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from workspace_members
    where workspace_id = ws and user_id = auth.uid()
  );
$$;

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.social_accounts enable row level security;
alter table public.posts enable row level security;
alter table public.post_media enable row level security;
alter table public.scheduled_posts enable row level security;
alter table public.published_posts enable row level security;
alter table public.hashtags enable row level security;
alter table public.post_hashtags enable row level security;
alter table public.mentions enable row level security;
alter table public.analytics enable row level security;
alter table public.logs enable row level security;
alter table public.notifications enable row level security;
alter table public.ai_generations enable row level security;

create policy "profiles: lecture soi-même" on public.profiles
  for select using (id = auth.uid());
create policy "profiles: maj soi-même" on public.profiles
  for update using (id = auth.uid());

create policy "workspaces: membres" on public.workspaces
  for select using (public.is_workspace_member(id));
create policy "workspaces: création" on public.workspaces
  for insert with check (created_by = auth.uid());

create policy "members: lecture par membres" on public.workspace_members
  for select using (public.is_workspace_member(workspace_id));

-- Politique générique pour toutes les tables portant workspace_id
create policy "social_accounts: workspace" on public.social_accounts
  for all using (public.is_workspace_member(workspace_id));
create policy "posts: workspace" on public.posts
  for all using (public.is_workspace_member(workspace_id));
create policy "post_media: workspace" on public.post_media
  for all using (public.is_workspace_member(workspace_id));
create policy "scheduled_posts: workspace" on public.scheduled_posts
  for all using (public.is_workspace_member(workspace_id));
create policy "published_posts: workspace" on public.published_posts
  for select using (public.is_workspace_member(workspace_id));
create policy "hashtags: workspace" on public.hashtags
  for all using (public.is_workspace_member(workspace_id));
create policy "post_hashtags: via post" on public.post_hashtags
  for all using (exists (
    select 1 from posts p where p.id = post_id and public.is_workspace_member(p.workspace_id)
  ));
create policy "mentions: workspace" on public.mentions
  for all using (public.is_workspace_member(workspace_id));
create policy "analytics: workspace" on public.analytics
  for select using (public.is_workspace_member(workspace_id));
create policy "logs: workspace" on public.logs
  for select using (public.is_workspace_member(workspace_id));
create policy "notifications: destinataire" on public.notifications
  for select using (user_id = auth.uid() or public.is_workspace_member(workspace_id));
create policy "ai_generations: workspace" on public.ai_generations
  for all using (public.is_workspace_member(workspace_id));

-- ── Triggers ──────────────────────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger posts_touch before update on public.posts
  for each row execute function public.touch_updated_at();

-- Profil auto à l'inscription
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
