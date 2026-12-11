-- Niyora support tickets and user preferences
-- Idempotent migration with RLS and private storage policies.

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text not null default 'system' check (theme in ('system', 'light', 'dark')),
  language text not null default 'en' check (language in ('en', 'fr')),
  email_notifications boolean not null default true,
  product_updates boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reference text not null unique,
  category text not null check (category in ('technical', 'account', 'billing', 'document_processing', 'ai_functionality', 'other')),
  priority text not null check (priority in ('low', 'normal', 'high')),
  status text not null default 'open' check (status in ('open', 'in_progress', 'awaiting_response', 'resolved', 'closed')),
  subject text not null,
  description text not null,
  attachment_paths jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.support_ticket_replies (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  message text not null,
  attachment_paths jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists user_preferences_user_id_idx on public.user_preferences(user_id);
create index if not exists support_tickets_user_id_updated_at_idx on public.support_tickets(user_id, updated_at desc);
create index if not exists support_tickets_status_idx on public.support_tickets(status);
create index if not exists support_ticket_replies_ticket_id_created_at_idx on public.support_ticket_replies(ticket_id, created_at asc);

-- Keep updated_at fresh for mutable tables.
drop trigger if exists user_preferences_touch_updated_at on public.user_preferences;
create trigger user_preferences_touch_updated_at
before update on public.user_preferences
for each row
execute procedure public.touch_updated_at();

drop trigger if exists support_tickets_touch_updated_at on public.support_tickets;
create trigger support_tickets_touch_updated_at
before update on public.support_tickets
for each row
execute procedure public.touch_updated_at();

alter table public.user_preferences enable row level security;
alter table public.support_tickets enable row level security;
alter table public.support_ticket_replies enable row level security;

-- user_preferences RLS
 drop policy if exists "user_preferences_select_own" on public.user_preferences;
create policy "user_preferences_select_own"
on public.user_preferences
for select
using (auth.uid() = user_id);

 drop policy if exists "user_preferences_insert_own" on public.user_preferences;
create policy "user_preferences_insert_own"
on public.user_preferences
for insert
with check (auth.uid() = user_id);

 drop policy if exists "user_preferences_update_own" on public.user_preferences;
create policy "user_preferences_update_own"
on public.user_preferences
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- support_tickets RLS
 drop policy if exists "support_tickets_select_own" on public.support_tickets;
create policy "support_tickets_select_own"
on public.support_tickets
for select
using (auth.uid() = user_id);

 drop policy if exists "support_tickets_insert_own" on public.support_tickets;
create policy "support_tickets_insert_own"
on public.support_tickets
for insert
with check (auth.uid() = user_id);

 drop policy if exists "support_tickets_update_own" on public.support_tickets;
create policy "support_tickets_update_own"
on public.support_tickets
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- support_ticket_replies RLS
 drop policy if exists "support_ticket_replies_select_own" on public.support_ticket_replies;
create policy "support_ticket_replies_select_own"
on public.support_ticket_replies
for select
using (
  auth.uid() = user_id
  and exists (
    select 1
    from public.support_tickets t
    where t.id = ticket_id
      and t.user_id = auth.uid()
  )
);

 drop policy if exists "support_ticket_replies_insert_own" on public.support_ticket_replies;
create policy "support_ticket_replies_insert_own"
on public.support_ticket_replies
for insert
with check (
  auth.uid() = user_id
  and exists (
    select 1
    from public.support_tickets t
    where t.id = ticket_id
      and t.user_id = auth.uid()
  )
);

-- Private support attachments bucket (images only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'support-attachments',
  'support-attachments',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "storage_support_select_own" on storage.objects;
create policy "storage_support_select_own"
on storage.objects
for select
using (
  bucket_id = 'support-attachments'
  and auth.uid()::text = split_part(name, '/', 1)
);

drop policy if exists "storage_support_insert_own" on storage.objects;
create policy "storage_support_insert_own"
on storage.objects
for insert
with check (
  bucket_id = 'support-attachments'
  and auth.uid()::text = split_part(name, '/', 1)
);

drop policy if exists "storage_support_update_own" on storage.objects;
create policy "storage_support_update_own"
on storage.objects
for update
using (
  bucket_id = 'support-attachments'
  and auth.uid()::text = split_part(name, '/', 1)
)
with check (
  bucket_id = 'support-attachments'
  and auth.uid()::text = split_part(name, '/', 1)
);

drop policy if exists "storage_support_delete_own" on storage.objects;
create policy "storage_support_delete_own"
on storage.objects
for delete
using (
  bucket_id = 'support-attachments'
  and auth.uid()::text = split_part(name, '/', 1)
);
