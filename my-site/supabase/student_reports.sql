-- Run this in the Supabase SQL Editor, then create/confirm the private
-- "student-reports" bucket. The bucket insert is included below.

create table if not exists public.student_reports (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  title text not null,
  description text,
  storage_path text not null,
  file_name text not null,
  file_type text not null,
  file_size bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists student_reports_student_id_idx
  on public.student_reports(student_id);

alter table public.student_reports enable row level security;

grant usage on schema public to authenticated, service_role;
grant select on table public.student_reports to authenticated, service_role;
grant insert, update, delete on table public.student_reports to authenticated, service_role;

insert into storage.buckets (id, name, public)
values ('student-reports', 'student-reports', false)
on conflict (id) do update set public = excluded.public;

drop policy if exists "student_reports_admin_select" on public.student_reports;
create policy "student_reports_admin_select"
  on public.student_reports for select
  to authenticated
  using (
    exists (
      select 1 from public.admins
      where admins.user_id = auth.uid()
    )
  );

drop policy if exists "student_reports_student_select" on public.student_reports;
create policy "student_reports_student_select"
  on public.student_reports for select
  to authenticated
  using (
    exists (
      select 1
      from public.student_accounts
      where student_accounts.auth_user_id = auth.uid()
        and student_accounts.is_active = true
        and student_accounts.student_id = student_reports.student_id
    )
  );

drop policy if exists "student_reports_admin_insert" on public.student_reports;
create policy "student_reports_admin_insert"
  on public.student_reports for insert
  to authenticated
  with check (
    exists (
      select 1 from public.admins
      where admins.user_id = auth.uid()
    )
  );

drop policy if exists "student_reports_admin_update" on public.student_reports;
create policy "student_reports_admin_update"
  on public.student_reports for update
  to authenticated
  using (
    exists (
      select 1 from public.admins
      where admins.user_id = auth.uid()
    )
  );

drop policy if exists "student_reports_admin_delete" on public.student_reports;
create policy "student_reports_admin_delete"
  on public.student_reports for delete
  to authenticated
  using (
    exists (
      select 1 from public.admins
      where admins.user_id = auth.uid()
    )
  );

drop policy if exists "student_reports_admin_storage" on storage.objects;
create policy "student_reports_admin_storage"
  on storage.objects for all
  to authenticated
  using (
    bucket_id = 'student-reports'
    and exists (
      select 1 from public.admins
      where admins.user_id = auth.uid()
    )
  )
  with check (
    bucket_id = 'student-reports'
    and exists (
      select 1 from public.admins
      where admins.user_id = auth.uid()
    )
  );

drop policy if exists "student_reports_student_storage" on storage.objects;
create policy "student_reports_student_storage"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'student-reports'
    and exists (
      select 1
      from public.student_accounts
      where student_accounts.auth_user_id = auth.uid()
        and student_accounts.is_active = true
        and split_part(storage.objects.name, '/', 1) = student_accounts.student_id::text
    )
  );
UPDATE storage.buckets
SET allowed_mime_types = ARRAY['application/pdf']
WHERE id = 'student-reports';