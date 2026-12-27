-- Traecket administrator access. The allowlist is enforced inside Postgres,
-- not by client-side navigation alone.
create or replace function public.is_traecket_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'naganjaneyulu.yazali@gmail.com';
$$;

revoke all on function public.is_traecket_admin() from public;
grant execute on function public.is_traecket_admin() to authenticated;

-- A narrowly scoped summary endpoint. It returns only account-directory fields
-- and aggregate counts; callers must pass the database-side admin check.
create or replace function public.admin_dashboard_summary()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  result jsonb;
begin
  if not public.is_traecket_admin() then
    raise exception 'Administrator access required.' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'parent_accounts', (select count(*) from public.families),
    'student_accounts', (select count(*) from public.students),
    'students_with_progress', (
      select count(*)
      from public.student_progress p
      where p.payload is not null
        and p.payload <> '{}'::jsonb
    ),
    'recent_students', coalesce((
      select jsonb_agg(row_data order by created_at desc)
      from (
        select jsonb_build_object(
          'id', s.id,
          'display_name', s.display_name,
          'school_year', s.school_year,
          'student_user_id', s.student_user_id,
          'created_at', s.created_at,
          'parent_email', u.email
        ) as row_data,
        s.created_at
        from public.students s
        join public.families f on f.id = s.family_id
        left join auth.users u on u.id = f.parent_auth_user_id
        order by s.created_at desc
        limit 100
      ) recent
    ), '[]'::jsonb)
  ) into result;

  return result;
end;
$$;

revoke all on function public.admin_dashboard_summary() from public;
grant execute on function public.admin_dashboard_summary() to authenticated;
