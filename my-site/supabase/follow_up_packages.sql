-- Add persistent, admin-configurable Follow-up Session packages.
-- additional_services.follow_up_packages is JSONB:
-- [{ "id": "uuid-or-string", "quantity": 1, "price": 899, "is_enabled": true }]
alter table public.additional_services
  add column if not exists follow_up_packages jsonb not null default '[]'::jsonb;
