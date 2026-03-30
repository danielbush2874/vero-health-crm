-- ============================================================
-- Vero Health Center CRM — Database Schema
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Enums
create type user_role as enum ('admin', 'doctor', 'staff', 'viewer');
create type phase_type as enum ('initial', 'corrective', 'wellness');

-- ============================================================
-- Profiles (extends Supabase auth.users)
-- ============================================================
create table profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null,
  email text not null,
  role user_role not null default 'staff',
  created_at timestamptz not null default now()
);

-- Auto-create profile on user sign-up
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'staff')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ============================================================
-- Patients
-- ============================================================
create table patients (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  patient_id_number text unique,
  reference_type text,
  reference text,
  reason text,
  individual_stopped_for_appointment text,
  booked_how text,
  skip_day_1 boolean not null default false,
  first_contact_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger patients_updated_at
  before update on patients
  for each row execute procedure update_updated_at();

-- ============================================================
-- Appointments (Day 1 and Day 2)
-- ============================================================
create table appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references patients(id) on delete cascade,
  day_number smallint not null check (day_number in (1, 2)),
  scheduled_date date,
  actual_date date,
  showed_up boolean,
  team_member_id uuid references profiles(id),
  appointment_length_min integer,
  amount_paid numeric(10,2),
  appointment_type text,
  -- Niche flags
  neuropathy boolean not null default false,
  chiropractic boolean not null default false,
  regenerative_medicine boolean not null default false,
  gut_health boolean not null default false,
  weight_loss boolean not null default false,
  hormones boolean not null default false,
  decompression boolean not null default false,
  knee boolean not null default false,
  shoulder boolean not null default false,
  shockwave boolean not null default false,
  not_applicable boolean not null default false,
  -- Day 1 specific
  tm_day1_touch_point text,
  day1_close boolean,
  scheduled_day2 boolean,
  -- Day 2 specific
  reason_not_scheduled text,
  who_took_xrays text,
  created_at timestamptz not null default now(),
  unique(patient_id, day_number)
);

-- ============================================================
-- Care Plan Sign-Ups
-- ============================================================
create table care_plan_signups (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references patients(id) on delete cascade unique,
  signed_up boolean,
  reason_not_signing_up text,
  sign_up_date date,
  payment_option text,
  pif_price_presented numeric(10,2),
  pif_price_picked numeric(10,2),
  -- Niche selections and prices
  neuropathy boolean not null default false,
  neuropathy_pif_price numeric(10,2),
  chiropractic boolean not null default false,
  chiropractic_pif_price numeric(10,2),
  regenerative_medicine boolean not null default false,
  regen_med_pif_price numeric(10,2),
  gut_health boolean not null default false,
  gut_health_pif_price numeric(10,2),
  weight_loss boolean not null default false,
  weight_loss_pif_price numeric(10,2),
  hormones boolean not null default false,
  hormones_pif_price numeric(10,2),
  decompression boolean not null default false,
  decompression_pif_price numeric(10,2),
  knee boolean not null default false,
  knee_pif_price numeric(10,2),
  shoulder boolean not null default false,
  shoulder_pif_price numeric(10,2),
  shockwave boolean not null default false,
  shockwave_pif_price numeric(10,2),
  other_pif_price numeric(10,2),
  wellness_kit boolean not null default false,
  wellness_kit_pif_price numeric(10,2),
  not_applicable boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Care Phases (Initial / Corrective / Wellness)
-- ============================================================
create table care_phases (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references patients(id) on delete cascade,
  phase_type phase_type not null,
  completion_date date,
  showed_up boolean,
  signed_up_next boolean,
  reason_not_signing_up text,
  frequency text,
  team_member_id uuid references profiles(id),
  payment_option text,
  pif_price numeric(10,2),
  created_at timestamptz not null default now(),
  unique(patient_id, phase_type)
);

-- ============================================================
-- Dropouts
-- ============================================================
create table dropouts (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references patients(id) on delete cascade,
  dropout_number smallint not null check (dropout_number in (1, 2)),
  dropout_date date,
  phase_of_care text,
  visits_completed integer,
  amount_done numeric(10,2),
  amount_not_completed numeric(10,2),
  reason text,
  created_at timestamptz not null default now(),
  unique(patient_id, dropout_number)
);

-- ============================================================
-- Testimonials
-- ============================================================
create table testimonials (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references patients(id) on delete cascade unique,
  google_review_date date,
  google_review_assignment text,
  video_testimonial_date date,
  video_testimonial_assignment text,
  written_testimonial_date date,
  written_testimonial_assignment text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Daily Metrics (PME Data)
-- ============================================================
create table daily_metrics (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  people_on_schedule integer,
  total_patient_visits integer,
  show_up_pct numeric(5,2),
  avg_wait_time_min numeric(5,1),
  time_available text,
  slots_non_hormone integer,
  slots_hormone integer,
  slots_new_patient integer,
  slots_day2_non_hormone integer,
  slots_day2_hormone integer,
  slots_day2_total integer,
  slots_prof integer,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Team Member Activity (TM Data)
-- ============================================================
create table team_member_activity (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  employee_id uuid not null references profiles(id),
  niches_discussed integer default 0,
  gift_of_health_sold integer default 0,
  google_reviews_asked integer default 0,
  video_testimonials_asked integer default 0,
  ht_asks integer default 0,
  ht_completed integer default 0,
  adjustments integer default 0,
  re_evals integer default 0,
  re_exams integer default 0,
  dollar_amount numeric(10,2),
  patient_name text,
  product text,
  hour_adjustment numeric(5,2),
  created_at timestamptz not null default now(),
  unique(date, employee_id)
);

-- ============================================================
-- Marketing Expenses
-- ============================================================
create table marketing_expenses (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  reference_type text,
  reference text,
  marketing_amount numeric(10,2) default 0,
  tm_hours numeric(5,2) default 0,
  hours_amount numeric(10,2) default 0,
  total numeric(10,2) generated always as (coalesce(marketing_amount, 0) + coalesce(hours_amount, 0)) stored,
  leads_count integer default 0,
  notes text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table profiles enable row level security;
alter table patients enable row level security;
alter table appointments enable row level security;
alter table care_plan_signups enable row level security;
alter table care_phases enable row level security;
alter table dropouts enable row level security;
alter table testimonials enable row level security;
alter table daily_metrics enable row level security;
alter table team_member_activity enable row level security;
alter table marketing_expenses enable row level security;

-- Helper function to get current user's role
create or replace function get_my_role()
returns user_role as $$
  select role from profiles where id = auth.uid();
$$ language sql security definer;

-- Profiles: users can read all, only admin can manage
create policy "profiles_select" on profiles for select to authenticated using (true);
create policy "profiles_insert" on profiles for insert to authenticated with check (get_my_role() = 'admin' or id = auth.uid());
create policy "profiles_update" on profiles for update to authenticated using (get_my_role() = 'admin' or id = auth.uid());
create policy "profiles_delete" on profiles for delete to authenticated using (get_my_role() = 'admin');

-- Patient data: all authenticated users can read, staff/doctor/admin can write
create policy "patients_select" on patients for select to authenticated using (true);
create policy "patients_insert" on patients for insert to authenticated with check (get_my_role() in ('admin', 'doctor', 'staff'));
create policy "patients_update" on patients for update to authenticated using (get_my_role() in ('admin', 'doctor', 'staff'));
create policy "patients_delete" on patients for delete to authenticated using (get_my_role() = 'admin');

-- Same pattern for all clinical tables
create policy "appointments_select" on appointments for select to authenticated using (true);
create policy "appointments_write" on appointments for all to authenticated using (get_my_role() in ('admin', 'doctor', 'staff'));

create policy "care_plan_signups_select" on care_plan_signups for select to authenticated using (true);
create policy "care_plan_signups_write" on care_plan_signups for all to authenticated using (get_my_role() in ('admin', 'doctor', 'staff'));

create policy "care_phases_select" on care_phases for select to authenticated using (true);
create policy "care_phases_write" on care_phases for all to authenticated using (get_my_role() in ('admin', 'doctor', 'staff'));

create policy "dropouts_select" on dropouts for select to authenticated using (true);
create policy "dropouts_write" on dropouts for all to authenticated using (get_my_role() in ('admin', 'doctor', 'staff'));

create policy "testimonials_select" on testimonials for select to authenticated using (true);
create policy "testimonials_write" on testimonials for all to authenticated using (get_my_role() in ('admin', 'doctor', 'staff'));

create policy "daily_metrics_select" on daily_metrics for select to authenticated using (true);
create policy "daily_metrics_write" on daily_metrics for all to authenticated using (get_my_role() in ('admin', 'doctor', 'staff'));

create policy "team_member_activity_select" on team_member_activity for select to authenticated using (true);
create policy "team_member_activity_write" on team_member_activity for all to authenticated using (get_my_role() in ('admin', 'doctor', 'staff'));

create policy "marketing_expenses_select" on marketing_expenses for select to authenticated using (true);
create policy "marketing_expenses_write" on marketing_expenses for all to authenticated using (get_my_role() in ('admin', 'doctor', 'staff'));

-- ============================================================
-- Indexes for common queries
-- ============================================================
create index patients_first_contact_date_idx on patients(first_contact_date);
create index appointments_patient_id_idx on appointments(patient_id);
create index appointments_actual_date_idx on appointments(actual_date);
create index care_plan_signups_sign_up_date_idx on care_plan_signups(sign_up_date);
create index daily_metrics_date_idx on daily_metrics(date);
create index team_member_activity_date_idx on team_member_activity(date);
create index marketing_expenses_date_idx on marketing_expenses(date);
