export const SUPABASE_SETUP_SQL = `-- Community Development For Good Hope (CDGH) — Supabase Schema & RLS Setup
-- Run this once in your Supabase Project -> SQL Editor

create table if not exists public.org_settings (
  id text primary key default 'default',
  data jsonb not null,
  updated_at timestamptz default now()
);

create table if not exists public.leadership_members (
  id text primary key,
  full_name text not null,
  role_title text not null,
  bio text not null,
  photo_url text default '',
  display_order int not null default 1,
  needs_role_confirmation boolean default false,
  verification_note text default '',
  updated_at timestamptz default now()
);

create table if not exists public.programs (
  id text primary key,
  slug text not null unique,
  index_order int not null,
  title text not null,
  pillar_category text not null,
  summary text not null,
  full_description text not null,
  target_communities text not null,
  key_activities jsonb not null default '[]'::jsonb,
  location_scope text not null,
  cover_image_url text default '',
  is_featured boolean default false,
  is_published boolean default true,
  updated_at text not null
);

create table if not exists public.impact_metrics (
  id text primary key,
  label text not null,
  value_text text default '',
  status_label text not null default 'Pending Verified Reporting',
  reporting_period text not null default 'Baseline Audit',
  source_note text default ''
);

create table if not exists public.posts (
  id text primary key,
  title text not null,
  category text not null,
  excerpt text not null,
  body text not null,
  author_name text not null,
  cover_image_url text default '',
  attachment_url text default '',
  published_at text not null,
  is_published boolean default true
);

create table if not exists public.media_items (
  id text primary key,
  title text not null,
  caption text not null,
  media_type text not null check (media_type in ('photo', 'video')),
  media_url text not null,
  program_id text default '',
  consent_verified boolean not null default false,
  is_illustrative boolean not null default false,
  captured_date text not null
);

create table if not exists public.applications (
  id text primary key,
  reference_code text not null unique,
  type text not null,
  applicant_name text not null,
  organization_name text default '',
  email text not null,
  phone text default '',
  country text default '',
  program_interest text default '',
  availability_or_scope text default '',
  message text not null,
  status text not null default 'new',
  admin_notes text default '',
  created_at timestamptz default now()
);

create table if not exists public.donation_pledges (
  id text primary key,
  reference_code text not null unique,
  donor_name text not null,
  donor_email text not null,
  country text default '',
  currency text not null check (currency in ('USD', 'KES')),
  amount numeric not null,
  frequency text not null check (frequency in ('one_time', 'monthly')),
  program_id text default '',
  program_title text not null,
  payment_method text not null,
  transaction_ref text default '',
  status text not null default 'pending',
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.org_settings enable row level security;
alter table public.leadership_members enable row level security;
alter table public.programs enable row level security;
alter table public.impact_metrics enable row level security;
alter table public.posts enable row level security;
alter table public.media_items enable row level security;
alter table public.applications enable row level security;
alter table public.donation_pledges enable row level security;

-- Public read access for non-sensitive institutional content
create policy "Public read settings" on public.org_settings for select using (true);
create policy "Public read leadership" on public.leadership_members for select using (true);
create policy "Public read programs" on public.programs for select using (is_published = true);
create policy "Public read metrics" on public.impact_metrics for select using (true);
create policy "Public read posts" on public.posts for select using (is_published = true);
create policy "Public read consented media" on public.media_items for select using (consent_verified = true);

-- Public insert allowed for applications and pledges; reading/updating restricted to authenticated staff
create policy "Public submit application" on public.applications for insert with check (true);
create policy "Public submit pledge" on public.donation_pledges for insert with check (true);

create policy "Authenticated staff manage all" on public.org_settings for all using (auth.role() = 'authenticated');
create policy "Authenticated staff manage leadership" on public.leadership_members for all using (auth.role() = 'authenticated');
create policy "Authenticated staff manage programs" on public.programs for all using (auth.role() = 'authenticated');
create policy "Authenticated staff manage metrics" on public.impact_metrics for all using (auth.role() = 'authenticated');
create policy "Authenticated staff manage posts" on public.posts for all using (auth.role() = 'authenticated');
create policy "Authenticated staff manage media" on public.media_items for all using (auth.role() = 'authenticated');
create policy "Authenticated staff manage applications" on public.applications for all using (auth.role() = 'authenticated');
create policy "Authenticated staff manage pledges" on public.donation_pledges for all using (auth.role() = 'authenticated');

-- Storage bucket for consented community photos and PDF reports
insert into storage.buckets (id, name, public)
values ('cdgh-media', 'cdgh-media', true)
on conflict (id) do nothing;
`;
