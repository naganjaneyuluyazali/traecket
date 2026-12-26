-- Allow a signed-in student to clear the first-login password-change requirement.
-- The function can only update the student row linked to the current auth user.
create or replace function public.complete_my_student_password_change()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.students
  set must_change_password = false
  where auth_user_id = auth.uid();

  if not found then
    raise exception 'Student profile not found for this account.'
      using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.complete_my_student_password_change() from public;
grant execute on function public.complete_my_student_password_change() to authenticated;
