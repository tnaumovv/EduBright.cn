begin;

create table public.student_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null check (
    char_length(first_name) between 1 and 80
      and first_name = btrim(first_name)
      and first_name !~ '[[:cntrl:]]'
  ),
  last_name text not null check (
    char_length(last_name) between 1 and 80
      and last_name = btrim(last_name)
      and last_name !~ '[[:cntrl:]]'
  ),
  phone text not null check (phone ~ '^[+][1-9][0-9]{7,14}$')
);

alter table public.student_profiles enable row level security;

revoke all on table public.student_profiles from public, anon, authenticated;
grant select, insert on table public.student_profiles to authenticated;

create policy student_profiles_read_own on public.student_profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy student_profiles_insert_own on public.student_profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

commit;
