-- Private cloud progress, isolated by the authenticated student account.
create table if not exists public.student_progress (
  student_auth_user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{"subjects":[],"topics":[],"challengeAttempts":[]}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint student_progress_payload_object check (jsonb_typeof(payload) = 'object')
);

alter table public.student_progress enable row level security;

drop policy if exists "Students manage their own progress" on public.student_progress;
create policy "Students manage their own progress"
on public.student_progress for all to authenticated
using (student_auth_user_id = (select auth.uid()))
with check (student_auth_user_id = (select auth.uid()));

drop policy if exists "Parents can read their children's progress" on public.student_progress;
create policy "Parents can read their children's progress"
on public.student_progress for select to authenticated
using (
  exists (
    select 1
    from public.students s
    join public.families f on f.id = s.family_id
    where s.auth_user_id = student_progress.student_auth_user_id
      and f.parent_auth_user_id = (select auth.uid())
  )
);

grant select, insert, update, delete on public.student_progress to authenticated;
