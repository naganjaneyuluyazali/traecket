-- Category 1: official past-paper source register.
-- Store provenance and official links, not copied copyrighted exam questions.
create table if not exists public.category1_question_sources (
  id uuid primary key default gen_random_uuid(),
  subject_id text not null,
  subject_name text not null,
  exam_board text not null,
  qualification text not null default 'GCSE',
  specification_code text not null,
  exam_series text not null,
  exam_year integer not null check (exam_year between 2000 and 2100),
  paper_reference text not null,
  question_reference text not null,
  topic text not null,
  marks integer check (marks is null or marks > 0),
  tier text check (tier is null or tier in ('Foundation','Higher','Mixed','Not applicable')),
  official_paper_url text not null,
  official_mark_scheme_url text,
  source_status text not null default 'verified' check (source_status in ('verified','link-only','needs-review')),
  created_at timestamptz not null default now(),
  unique (exam_board, specification_code, exam_series, exam_year, paper_reference, question_reference)
);

create index if not exists category1_sources_subject_idx
  on public.category1_question_sources(subject_id, exam_board, exam_year desc);

alter table public.category1_question_sources enable row level security;

drop policy if exists "Registered students and linked parents can read Category 1 sources" on public.category1_question_sources;
create policy "Registered students and linked parents can read Category 1 sources"
on public.category1_question_sources for select to authenticated
using (
  public.is_traecket_admin()
  or exists (
    select 1 from public.students s
    where s.auth_user_id = (select auth.uid())
  )
  or exists (
    select 1
    from public.families f
    join public.students s on s.family_id = f.id
    where f.parent_auth_user_id = (select auth.uid())
  )
);

-- No client-side insert/update/delete policies: only trusted administrator tooling
-- or a privileged server-side import may publish verified source records.
revoke all on public.category1_question_sources from anon;
grant select on public.category1_question_sources to authenticated;
