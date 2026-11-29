begin;
create table public.profiles (
 id uuid primary key references auth.users on delete cascade,
 name text, email text, photo text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.themes (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users on delete cascade,
 name text not null check (char_length(trim(name)) between 1 and 100),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index themes_user_id on public.themes(user_id);
create table public.saved (
 id uuid primary key default gen_random_uuid(),
 theme_id uuid not null references public.themes on delete cascade,
 passage_id text not null,
 reference text not null,
 note text not null default '' check (char_length(note)<=10000),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique (theme_id,passage_id)
);
-- Papéis são atribuídos somente pelo painel/SQL do Supabase, nunca pelo navegador.
create table public.user_roles (
 user_id uuid primary key references auth.users on delete cascade,
 role text not null check (role in ('admin')),
 created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.themes enable row level security;
alter table public.saved enable row level security;
create policy own_profile on public.profiles for all to authenticated using ((select auth.uid())=id) with check ((select auth.uid())=id);
alter table public.user_roles enable row level security;
create policy own_role_read on public.user_roles for select to authenticated using ((select auth.uid())=user_id);
revoke all on public.user_roles from anon,authenticated;
grant select on public.user_roles to authenticated;
create policy own_themes on public.themes for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy own_saved on public.saved for all to authenticated
 using (exists(select 1 from public.themes where themes.id=saved.theme_id and themes.user_id=(select auth.uid())))
 with check (exists(select 1 from public.themes where themes.id=saved.theme_id and themes.user_id=(select auth.uid())));
revoke all on public.profiles,public.themes,public.saved from anon;
grant select,insert,update,delete on public.profiles,public.themes,public.saved to authenticated;
create function public.minha_biblia_touch() returns trigger language plpgsql set search_path='' as $$
begin
 new.updated_at=now();
 return new;
end;
$$;
create trigger touch_profile before update on public.profiles for each row execute function public.minha_biblia_touch();
create trigger touch_theme before update on public.themes for each row execute function public.minha_biblia_touch();
create trigger touch_saved before update on public.saved for each row execute function public.minha_biblia_touch();
commit;
