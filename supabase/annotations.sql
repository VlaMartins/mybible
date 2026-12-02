-- Execute este arquivo uma vez no SQL Editor do Supabase.
create table if not exists public.annotations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id text not null,
  book_name text not null,
  chapter integer,
  verse integer,
  content text not null check (char_length(trim(content)) between 1 and 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint annotations_chapter_positive check (chapter is null or chapter > 0),
  constraint annotations_verse_positive check (verse is null or verse > 0),
  constraint annotations_verse_requires_chapter check (verse is null or chapter is not null)
);

alter table public.annotations enable row level security;

drop policy if exists "Users manage own annotations" on public.annotations;
create policy "Users manage own annotations"
  on public.annotations for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update, delete on public.annotations to authenticated;
