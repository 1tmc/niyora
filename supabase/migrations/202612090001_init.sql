-- Niyora Supabase foundation migration
-- Run in Supabase SQL editor or via Supabase CLI migration workflow.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  filename text not null,
  file_type text not null check (file_type in ('PDF', 'TXT')),
  file_size bigint not null check (file_size >= 0),
  storage_path text not null,
  processing_status text not null default 'ready' check (processing_status in ('ready', 'processing', 'failed')),
  extracted_text text,
  extracted_pages jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  document_id uuid references public.documents(id) on delete set null,
  title text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.usage_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  operation_type text not null,
  credits_consumed integer not null default 1 check (credits_consumed >= 0),
  related_document_id uuid references public.documents(id) on delete set null,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create index if not exists documents_user_id_created_at_idx on public.documents(user_id, created_at desc);
create unique index if not exists documents_storage_path_idx on public.documents(storage_path);
create index if not exists conversations_user_id_updated_at_idx on public.conversations(user_id, updated_at desc);
create index if not exists conversations_document_id_idx on public.conversations(document_id);
create index if not exists messages_conversation_id_created_at_idx on public.messages(conversation_id, created_at asc);
create index if not exists usage_records_user_id_created_at_idx on public.usage_records(user_id, created_at desc);
create index if not exists usage_records_operation_type_idx on public.usage_records(operation_type);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
before update on public.profiles
for each row
execute procedure public.touch_updated_at();

drop trigger if exists documents_touch_updated_at on public.documents;
create trigger documents_touch_updated_at
before update on public.documents
for each row
execute procedure public.touch_updated_at();

drop trigger if exists conversations_touch_updated_at on public.conversations;
create trigger conversations_touch_updated_at
before update on public.conversations
for each row
execute procedure public.touch_updated_at();

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = case
          when excluded.full_name is not null and length(trim(excluded.full_name)) > 0 then excluded.full_name
          else public.profiles.full_name
        end,
        updated_at = now();

  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'niyora_on_auth_user_created'
      and tgrelid = 'auth.users'::regclass
      and not tgisinternal
  ) then
    create trigger niyora_on_auth_user_created
    after insert on auth.users
    for each row
    execute procedure public.handle_new_user_profile();
  end if;
end;
$$;

insert into public.profiles (id, email)
select id, email
from auth.users
on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.documents enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.usage_records enable row level security;

-- Profiles RLS
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles
for select
using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles
for insert
with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);

-- Documents RLS
drop policy if exists "documents_select_own" on public.documents;
create policy "documents_select_own"
on public.documents
for select
using (auth.uid() = user_id);

drop policy if exists "documents_insert_own" on public.documents;
create policy "documents_insert_own"
on public.documents
for insert
with check (auth.uid() = user_id);

drop policy if exists "documents_update_own" on public.documents;
create policy "documents_update_own"
on public.documents
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "documents_delete_own" on public.documents;
create policy "documents_delete_own"
on public.documents
for delete
using (auth.uid() = user_id);

-- Conversations RLS
drop policy if exists "conversations_select_own" on public.conversations;
create policy "conversations_select_own"
on public.conversations
for select
using (auth.uid() = user_id);

drop policy if exists "conversations_insert_own" on public.conversations;
create policy "conversations_insert_own"
on public.conversations
for insert
with check (
  auth.uid() = user_id
  and (
    document_id is null
    or exists (
      select 1
      from public.documents d
      where d.id = document_id
        and d.user_id = auth.uid()
    )
  )
);

drop policy if exists "conversations_update_own" on public.conversations;
create policy "conversations_update_own"
on public.conversations
for update
using (auth.uid() = user_id)
with check (
  auth.uid() = user_id
  and (
    document_id is null
    or exists (
      select 1
      from public.documents d
      where d.id = document_id
        and d.user_id = auth.uid()
    )
  )
);

drop policy if exists "conversations_delete_own" on public.conversations;
create policy "conversations_delete_own"
on public.conversations
for delete
using (auth.uid() = user_id);

-- Messages RLS
drop policy if exists "messages_select_own" on public.messages;
create policy "messages_select_own"
on public.messages
for select
using (auth.uid() = user_id);

drop policy if exists "messages_insert_own" on public.messages;
create policy "messages_insert_own"
on public.messages
for insert
with check (
  auth.uid() = user_id
  and exists (
    select 1
    from public.conversations c
    where c.id = conversation_id
      and c.user_id = auth.uid()
  )
);

drop policy if exists "messages_delete_own" on public.messages;
create policy "messages_delete_own"
on public.messages
for delete
using (auth.uid() = user_id);

-- Usage records RLS
drop policy if exists "usage_records_select_own" on public.usage_records;
create policy "usage_records_select_own"
on public.usage_records
for select
using (auth.uid() = user_id);

drop policy if exists "usage_records_insert_own" on public.usage_records;
create policy "usage_records_insert_own"
on public.usage_records
for insert
with check (
  auth.uid() = user_id
  and (
    related_document_id is null
    or exists (
      select 1
      from public.documents d
      where d.id = related_document_id
        and d.user_id = auth.uid()
    )
  )
);

-- Storage bucket and policies for uploaded documents
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'documents',
  'documents',
  false,
  20971520,
  array[
    'application/pdf',
    'text/plain'
  ]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "storage_documents_select_own" on storage.objects;
create policy "storage_documents_select_own"
on storage.objects
for select
using (
  bucket_id = 'documents'
  and auth.uid()::text = split_part(name, '/', 1)
);

drop policy if exists "storage_documents_insert_own" on storage.objects;
create policy "storage_documents_insert_own"
on storage.objects
for insert
with check (
  bucket_id = 'documents'
  and auth.uid()::text = split_part(name, '/', 1)
);

drop policy if exists "storage_documents_update_own" on storage.objects;
create policy "storage_documents_update_own"
on storage.objects
for update
using (
  bucket_id = 'documents'
  and auth.uid()::text = split_part(name, '/', 1)
)
with check (
  bucket_id = 'documents'
  and auth.uid()::text = split_part(name, '/', 1)
);

drop policy if exists "storage_documents_delete_own" on storage.objects;
create policy "storage_documents_delete_own"
on storage.objects
for delete
using (
  bucket_id = 'documents'
  and auth.uid()::text = split_part(name, '/', 1)
);
