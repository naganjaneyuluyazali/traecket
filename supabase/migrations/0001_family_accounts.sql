-- Traecket family accounts: parent email identity and up to two child profiles.
-- Apply this migration in the Supabase SQL Editor.
-- Student authentication provisioning will be handled by a server-side Edge Function.

create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  parent_auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  student_user_id text not null unique,
  display_name text not null check (char_length(trim(display_name)) between 1 and 80),
  school_year text not null check (school_year in ('Year 7','Year 8','Year 9','Year 10','Year 11')),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  must_change_password boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists students_family_id_idx on public.students(family_id);

-- Enforce the two-child limit in the database, including privileged server writes.
create or replace function public.enforce_family_student_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(new.family_id::text, 0));
  select count(*) into current_count
  from public.students
  where family_id = new.family_id
    and (tg_op = 'INSERT' or id <> new.id);

  if current_count >= 2 then
    raise exception 'A family can have a maximum of two child accounts.'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists students_enforce_family_limit on public.students;
create trigger students_enforce_family_limit
before insert or update of family_id on public.students
for each row execute function public.enforce_family_student_limit();

-- Parent calls this after verifying their email with OTP. Idempotent per parent.
create or replace function public.ensure_my_family()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  family_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required.' using errcode = '28000';
  end if;
  insert into public.families (parent_auth_user_id)
  values (auth.uid())
  on conflict (parent_auth_user_id) do nothing;
  select f.id into family_id
  from public.families f
  where f.parent_auth_user_id = auth.uid();
  return family_id;
end;
$$;

revoke all on function public.ensure_my_family() from public;
grant execute on function public.ensure_my_family() to authenticated;

alter table public.families enable row level security;
alter table public.students enable row level security;

drop policy if exists "Parents can read their own family" on public.families;
create policy "Parents can read their own family"
on public.families for select to authenticated
using (parent_auth_user_id = (select auth.uid()));

drop policy if exists "Family members can read linked student profiles" on public.students;
create policy "Family members can read linked student profiles"
on public.students for select to authenticated
using (
  auth_user_id = (select auth.uid())
  or exists (
    select 1 from public.families f
    where f.id = students.family_id
      and f.parent_auth_user_id = (select auth.uid())
  )
);

-- Deliberately no direct client write policies on students.
-- A trusted Edge Function will validate the parent and provision child accounts.
grant select on public.families, public.students to authenticated;
