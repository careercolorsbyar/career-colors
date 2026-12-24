-- Required for the existing server-side service-role Supabase client.
-- Run in the Supabase SQL editor before using the Admin Additional Services page.
grant select, insert, update, delete on table public.additional_services to service_role;
grant select, insert, update, delete on table public.additional_service_purchases to service_role;
grant select, insert, update, delete on table public.additional_service_access to service_role;

-- Prevent duplicate access rows. This is required for
-- upsert(..., { onConflict: "student_id,service_id" }) in the admin actions.
create unique index if not exists additional_service_access_student_service_uidx
  on public.additional_service_access (student_id, service_id);
