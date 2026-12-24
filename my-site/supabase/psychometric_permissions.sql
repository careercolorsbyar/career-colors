-- Run this in the Supabase SQL Editor.
-- Permissions are keyed by the registered student record and independently
-- control psychometric test and report access.

create table if not exists public.student_psychometric_permissions (
  student_id uuid primary key references public.students(id) on delete cascade,
  auth_user_id uuid,
  psychometric_test_access boolean not null default false,
  psychometric_report_access boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

create index if not exists student_psychometric_permissions_auth_user_id_idx
  on public.student_psychometric_permissions(auth_user_id);

insert into public.student_psychometric_permissions (
  student_id,
  auth_user_id,
  psychometric_test_access,
  psychometric_report_access
)
select
  student_accounts.student_id,
  student_accounts.auth_user_id,
  false,
  false
from public.student_accounts
on conflict (student_id) do update
set auth_user_id = excluded.auth_user_id;

alter table public.student_psychometric_permissions enable row level security;

grant usage on schema public to authenticated, service_role;
grant select on table public.student_psychometric_permissions to authenticated, service_role;
grant insert, update on table public.student_psychometric_permissions to authenticated, service_role;

drop policy if exists "psychometric_permissions_admin_all" on public.student_psychometric_permissions;
create policy "psychometric_permissions_admin_all"
  on public.student_psychometric_permissions for all
  to authenticated
  using (
    exists (
      select 1 from public.admins
      where admins.user_id = auth.uid()
        and admins.is_active = true
    )
  )
  with check (
    exists (
      select 1 from public.admins
      where admins.user_id = auth.uid()
        and admins.is_active = true
    )
  );

drop policy if exists "psychometric_permissions_student_own" on public.student_psychometric_permissions;
create policy "psychometric_permissions_student_own"
  on public.student_psychometric_permissions for select
  to authenticated
  using (
    exists (
      select 1
      from public.student_accounts
      where student_accounts.auth_user_id = auth.uid()
        and student_accounts.is_active = true
        and student_accounts.student_id = student_psychometric_permissions.student_id
    )
  );
