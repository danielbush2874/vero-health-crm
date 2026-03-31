-- ============================================================
-- Migration 002: Normalized niches + care plan templates
-- Run this in Supabase SQL Editor AFTER schema.sql
-- ============================================================

create table niches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  color text not null default '#3d6098',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table care_plan_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  base_price numeric(10,2),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table care_plan_template_niches (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references care_plan_templates(id) on delete cascade,
  niche_id uuid not null references niches(id) on delete cascade,
  default_price numeric(10,2),
  default_frequency text,
  unique(template_id, niche_id)
);

create table patient_care_plans (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references patients(id) on delete cascade,
  template_id uuid references care_plan_templates(id),
  status text not null default 'pending',
  signed_up boolean default false,
  reason_not_signing_up text,
  sign_up_date date,
  payment_option text,
  total_price numeric(10,2),
  signed_up_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table patient_care_plan_niches (
  id uuid primary key default gen_random_uuid(),
  patient_care_plan_id uuid not null references patient_care_plans(id) on delete cascade,
  niche_id uuid not null references niches(id),
  price numeric(10,2),
  unique(patient_care_plan_id, niche_id)
);

create table patient_phases (
  id uuid primary key default gen_random_uuid(),
  patient_care_plan_id uuid not null references patient_care_plans(id) on delete cascade,
  phase_type phase_type not null,
  start_date date,
  completion_date date,
  showed_up boolean,
  signed_up_next boolean,
  reason_not_signing_up text,
  frequency text,
  team_member_id uuid references profiles(id),
  payment_option text,
  pif_price numeric(10,2),
  created_at timestamptz not null default now(),
  unique(patient_care_plan_id, phase_type)
);

create table appointment_niches (
  appointment_id uuid not null references appointments(id) on delete cascade,
  niche_id uuid not null references niches(id) on delete cascade,
  primary key (appointment_id, niche_id)
);

create table app_settings (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);

alter table niches enable row level security;
alter table care_plan_templates enable row level security;
alter table care_plan_template_niches enable row level security;
alter table patient_care_plans enable row level security;
alter table patient_care_plan_niches enable row level security;
alter table patient_phases enable row level security;
alter table appointment_niches enable row level security;
alter table app_settings enable row level security;

create policy "niches_select" on niches for select to authenticated using (true);
create policy "niches_write" on niches for all to authenticated using (get_my_role() in ('admin', 'doctor', 'staff'));

create policy "care_plan_templates_select" on care_plan_templates for select to authenticated using (true);
create policy "care_plan_templates_write" on care_plan_templates for all to authenticated using (get_my_role() in ('admin', 'doctor'));

create policy "care_plan_template_niches_select" on care_plan_template_niches for select to authenticated using (true);
create policy "care_plan_template_niches_write" on care_plan_template_niches for all to authenticated using (get_my_role() in ('admin', 'doctor'));

create policy "patient_care_plans_select" on patient_care_plans for select to authenticated using (true);
create policy "patient_care_plans_write" on patient_care_plans for all to authenticated using (get_my_role() in ('admin', 'doctor', 'staff'));

create policy "patient_care_plan_niches_select" on patient_care_plan_niches for select to authenticated using (true);
create policy "patient_care_plan_niches_write" on patient_care_plan_niches for all to authenticated using (get_my_role() in ('admin', 'doctor', 'staff'));

create policy "patient_phases_select" on patient_phases for select to authenticated using (true);
create policy "patient_phases_write" on patient_phases for all to authenticated using (get_my_role() in ('admin', 'doctor', 'staff'));

create policy "appointment_niches_select" on appointment_niches for select to authenticated using (true);
create policy "appointment_niches_write" on appointment_niches for all to authenticated using (get_my_role() in ('admin', 'doctor', 'staff'));

create policy "app_settings_select" on app_settings for select to authenticated using (true);
create policy "app_settings_write" on app_settings for all to authenticated using (get_my_role() = 'admin');

insert into niches (name, slug, color, sort_order) values
  ('Neuropathy', 'neuropathy', '#7c3aed', 1),
  ('Chiropractic', 'chiropractic', '#3d6098', 2),
  ('Regenerative Medicine', 'regenerative_medicine', '#059669', 3),
  ('Gut Health', 'gut_health', '#d97706', 4),
  ('Weight Loss', 'weight_loss', '#db2777', 5),
  ('Hormones / BHRT', 'hormones', '#9333ea', 6),
  ('Decompression', 'decompression', '#2563eb', 7),
  ('Knee', 'knee', '#dc2626', 8),
  ('Shoulder', 'shoulder', '#ea580c', 9),
  ('Shockwave', 'shockwave', '#0891b2', 10);

insert into care_plan_templates (name, description, base_price, sort_order) values
  ('Chiropractic Care', 'Standard chiropractic adjustment plan', 4800, 1),
  ('Neuropathy Program', 'FDA-cleared neuropathy treatment protocol', 6200, 2),
  ('Hormone Therapy (BHRT)', 'Bio-identical hormone replacement therapy', 7500, 3),
  ('Decompression Package', 'Spinal decompression therapy plan', 5400, 4),
  ('Regenerative Medicine', 'Non-surgical joint pain treatment', 8500, 5),
  ('Weight Loss Program', 'Medically supervised weight loss', 3800, 6);
