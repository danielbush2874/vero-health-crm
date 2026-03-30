-- ============================================================
-- Vero Health Center CRM — Sample Seed Data
-- NOTE: Run schema.sql first. Then create users in Supabase Auth
-- dashboard, get their UUIDs, and replace the placeholders below.
--
-- Alternatively, use the app's admin interface to create staff.
-- This seed is for the mockup demo with sample patient data.
-- ============================================================

-- Sample profiles (replace UUIDs with real auth.users IDs after creating them)
-- You can create users via: Supabase Dashboard > Authentication > Users > Add User

-- For demo purposes, we'll use fixed UUIDs — replace with real ones:
-- admin@verohealthcenter.com  -> UUID_ADMIN
-- dr.smith@verohealthcenter.com -> UUID_DOCTOR
-- sarah@verohealthcenter.com -> UUID_STAFF1
-- mike@verohealthcenter.com -> UUID_STAFF2

-- ============================================================
-- Sample Patients (20 demo patients)
-- ============================================================
insert into patients (id, first_name, last_name, patient_id_number, reference_type, reference, reason, booked_how, first_contact_date) values
  ('11111111-0001-0001-0001-000000000001', 'James', 'Anderson', 'PT-001', 'Patient Referral', 'Mary Johnson', 'Back Pain', 'Phone', '2024-01-08'),
  ('11111111-0001-0001-0001-000000000002', 'Linda', 'Martinez', 'PT-002', 'Google Ad', 'Google', 'Neuropathy', 'Online', '2024-01-12'),
  ('11111111-0001-0001-0001-000000000003', 'Robert', 'Thompson', 'PT-003', 'Patient Referral', 'James Anderson', 'Knee Pain', 'Phone', '2024-01-15'),
  ('11111111-0001-0001-0001-000000000004', 'Patricia', 'Garcia', 'PT-004', 'Facebook Ad', 'Facebook', 'Weight Loss', 'Online', '2024-01-22'),
  ('11111111-0001-0001-0001-000000000005', 'Michael', 'Wilson', 'PT-005', 'Walk-In', 'Walk-In', 'Shoulder Pain', 'Walk-In', '2024-02-01'),
  ('11111111-0001-0001-0001-000000000006', 'Barbara', 'Davis', 'PT-006', 'Health Talk', 'Monthly HT', 'Hormones', 'Phone', '2024-02-05'),
  ('11111111-0001-0001-0001-000000000007', 'William', 'Rodriguez', 'PT-007', 'Patient Referral', 'Linda Martinez', 'Chiropractic', 'Phone', '2024-02-10'),
  ('11111111-0001-0001-0001-000000000008', 'Elizabeth', 'Lewis', 'PT-008', 'Google Ad', 'Google', 'Neuropathy', 'Online', '2024-02-14'),
  ('11111111-0001-0001-0001-000000000009', 'David', 'Lee', 'PT-009', 'Facebook Ad', 'Facebook', 'Decompression', 'Online', '2024-02-18'),
  ('11111111-0001-0001-0001-000000000010', 'Susan', 'Walker', 'PT-010', 'Patient Referral', 'Barbara Davis', 'Weight Loss', 'Phone', '2024-02-25'),
  ('11111111-0001-0001-0001-000000000011', 'Joseph', 'Hall', 'PT-011', 'Health Talk', 'Monthly HT', 'Chiropractic', 'Phone', '2024-03-04'),
  ('11111111-0001-0001-0001-000000000012', 'Jessica', 'Allen', 'PT-012', 'Google Ad', 'Google', 'Gut Health', 'Online', '2024-03-08'),
  ('11111111-0001-0001-0001-000000000013', 'Thomas', 'Young', 'PT-013', 'Patient Referral', 'Michael Wilson', 'Knee Pain', 'Phone', '2024-03-12'),
  ('11111111-0001-0001-0001-000000000014', 'Sarah', 'Hernandez', 'PT-014', 'Walk-In', 'Walk-In', 'Hormones', 'Walk-In', '2024-03-18'),
  ('11111111-0001-0001-0001-000000000015', 'Charles', 'King', 'PT-015', 'Facebook Ad', 'Facebook', 'Regenerative Medicine', 'Online', '2024-03-22'),
  ('11111111-0001-0001-0001-000000000016', 'Karen', 'Wright', 'PT-016', 'Patient Referral', 'Susan Walker', 'Back Pain', 'Phone', '2024-04-01'),
  ('11111111-0001-0001-0001-000000000017', 'Christopher', 'Lopez', 'PT-017', 'Google Ad', 'Google', 'Neuropathy', 'Online', '2024-04-08'),
  ('11111111-0001-0001-0001-000000000018', 'Nancy', 'Hill', 'PT-018', 'Health Talk', 'Monthly HT', 'Weight Loss', 'Phone', '2024-04-14'),
  ('11111111-0001-0001-0001-000000000019', 'Daniel', 'Scott', 'PT-019', 'Patient Referral', 'Charles King', 'Shoulder Pain', 'Phone', '2024-04-20'),
  ('11111111-0001-0001-0001-000000000020', 'Betty', 'Green', 'PT-020', 'Facebook Ad', 'Facebook', 'Chiropractic', 'Online', '2024-04-25');

-- ============================================================
-- Appointments (Day 1) — using placeholder team member UUID
-- Replace 'UUID_STAFF1' with a real profile UUID
-- ============================================================
-- For demo, we'll skip team_member_id foreign key (set null) since we don't have real UUIDs yet

insert into appointments (patient_id, day_number, scheduled_date, actual_date, showed_up, appointment_length_min, amount_paid, appointment_type, chiropractic, neuropathy, weight_loss, hormones, knee, shoulder, day1_close, scheduled_day2) values
  ('11111111-0001-0001-0001-000000000001', 1, '2024-01-10', '2024-01-10', true, 60, 0, 'New Patient', true, false, false, false, false, false, true, true),
  ('11111111-0001-0001-0001-000000000002', 1, '2024-01-14', '2024-01-14', true, 60, 0, 'New Patient', false, true, false, false, false, false, true, true),
  ('11111111-0001-0001-0001-000000000003', 1, '2024-01-17', '2024-01-17', true, 60, 0, 'New Patient', false, false, false, false, true, false, true, true),
  ('11111111-0001-0001-0001-000000000004', 1, '2024-01-24', '2024-01-24', true, 60, 0, 'New Patient', false, false, true, false, false, false, true, true),
  ('11111111-0001-0001-0001-000000000005', 1, '2024-02-03', '2024-02-03', true, 60, 0, 'New Patient', false, false, false, false, false, true, true, true),
  ('11111111-0001-0001-0001-000000000006', 1, '2024-02-07', '2024-02-07', true, 60, 0, 'New Patient', false, false, false, true, false, false, true, true),
  ('11111111-0001-0001-0001-000000000007', 1, '2024-02-12', '2024-02-12', true, 60, 0, 'New Patient', true, false, false, false, false, false, false, false),
  ('11111111-0001-0001-0001-000000000008', 1, '2024-02-16', '2024-02-16', true, 60, 0, 'New Patient', false, true, false, false, false, false, true, true),
  ('11111111-0001-0001-0001-000000000009', 1, '2024-02-20', '2024-02-20', true, 60, 0, 'New Patient', false, false, false, false, false, false, true, true),
  ('11111111-0001-0001-0001-000000000010', 1, '2024-02-27', '2024-02-27', true, 60, 0, 'New Patient', false, false, true, false, false, false, true, true),
  ('11111111-0001-0001-0001-000000000011', 1, '2024-03-06', '2024-03-06', true, 60, 0, 'New Patient', true, false, false, false, false, false, true, true),
  ('11111111-0001-0001-0001-000000000012', 1, '2024-03-10', '2024-03-10', true, 60, 0, 'New Patient', false, false, false, false, false, false, true, true),
  ('11111111-0001-0001-0001-000000000013', 1, '2024-03-14', '2024-03-14', false, null, 0, 'New Patient', false, false, false, false, true, false, false, false),
  ('11111111-0001-0001-0001-000000000014', 1, '2024-03-20', '2024-03-20', true, 60, 0, 'New Patient', false, false, false, true, false, false, true, true),
  ('11111111-0001-0001-0001-000000000015', 1, '2024-03-24', '2024-03-24', true, 60, 0, 'New Patient', false, false, false, false, false, false, true, true),
  ('11111111-0001-0001-0001-000000000016', 1, '2024-04-03', '2024-04-03', true, 60, 0, 'New Patient', true, false, false, false, false, false, true, true),
  ('11111111-0001-0001-0001-000000000017', 1, '2024-04-10', '2024-04-10', true, 60, 0, 'New Patient', false, true, false, false, false, false, true, true),
  ('11111111-0001-0001-0001-000000000018', 1, '2024-04-16', '2024-04-16', true, 60, 0, 'New Patient', false, false, true, false, false, false, false, false),
  ('11111111-0001-0001-0001-000000000019', 1, '2024-04-22', null, false, null, 0, 'New Patient', false, false, false, false, false, true, false, false),
  ('11111111-0001-0001-0001-000000000020', 1, '2024-04-27', '2024-04-27', true, 60, 0, 'New Patient', true, false, false, false, false, false, true, true);

-- Day 2 Appointments (patients who scheduled)
insert into appointments (patient_id, day_number, scheduled_date, actual_date, showed_up, amount_paid, appointment_type) values
  ('11111111-0001-0001-0001-000000000001', 2, '2024-01-17', '2024-01-17', true, 150, 'X-Ray + Report'),
  ('11111111-0001-0001-0001-000000000002', 2, '2024-01-21', '2024-01-21', true, 150, 'X-Ray + Report'),
  ('11111111-0001-0001-0001-000000000003', 2, '2024-01-24', '2024-01-24', true, 150, 'X-Ray + Report'),
  ('11111111-0001-0001-0001-000000000004', 2, '2024-01-31', '2024-01-31', true, 150, 'X-Ray + Report'),
  ('11111111-0001-0001-0001-000000000005', 2, '2024-02-10', '2024-02-10', true, 150, 'X-Ray + Report'),
  ('11111111-0001-0001-0001-000000000006', 2, '2024-02-14', '2024-02-14', true, 150, 'X-Ray + Report'),
  ('11111111-0001-0001-0001-000000000008', 2, '2024-02-23', '2024-02-23', true, 150, 'X-Ray + Report'),
  ('11111111-0001-0001-0001-000000000009', 2, '2024-02-27', '2024-02-27', false, 150, 'X-Ray + Report'),
  ('11111111-0001-0001-0001-000000000010', 2, '2024-03-05', '2024-03-05', true, 150, 'X-Ray + Report'),
  ('11111111-0001-0001-0001-000000000011', 2, '2024-03-13', '2024-03-13', true, 150, 'X-Ray + Report'),
  ('11111111-0001-0001-0001-000000000012', 2, '2024-03-17', '2024-03-17', true, 150, 'X-Ray + Report'),
  ('11111111-0001-0001-0001-000000000014', 2, '2024-03-27', '2024-03-27', true, 150, 'X-Ray + Report'),
  ('11111111-0001-0001-0001-000000000015', 2, '2024-03-31', '2024-03-31', true, 150, 'X-Ray + Report'),
  ('11111111-0001-0001-0001-000000000016', 2, '2024-04-10', '2024-04-10', true, 150, 'X-Ray + Report'),
  ('11111111-0001-0001-0001-000000000017', 2, '2024-04-17', '2024-04-17', true, 150, 'X-Ray + Report'),
  ('11111111-0001-0001-0001-000000000020', 2, '2024-05-04', '2024-05-04', true, 150, 'X-Ray + Report');

-- ============================================================
-- Care Plan Sign-Ups
-- ============================================================
insert into care_plan_signups (patient_id, signed_up, sign_up_date, payment_option, pif_price_picked, chiropractic, chiropractic_pif_price, neuropathy, neuropathy_pif_price, weight_loss, weight_loss_pif_price, hormones, hormones_pif_price, knee, knee_pif_price, shoulder, shoulder_pif_price) values
  ('11111111-0001-0001-0001-000000000001', true, '2024-01-17', 'PIF', 4800, true, 4800, false, null, false, null, false, null, false, null, false, null),
  ('11111111-0001-0001-0001-000000000002', true, '2024-01-21', 'PIF', 6200, false, null, true, 6200, false, null, false, null, false, null, false, null),
  ('11111111-0001-0001-0001-000000000003', true, '2024-01-24', 'Payment Plan', 5400, false, null, false, null, false, null, false, null, true, 5400, false, null),
  ('11111111-0001-0001-0001-000000000004', true, '2024-01-31', 'PIF', 3800, false, null, false, null, true, 3800, false, null, false, null, false, null),
  ('11111111-0001-0001-0001-000000000005', true, '2024-02-10', 'PIF', 4200, false, null, false, null, false, null, false, null, false, null, true, 4200),
  ('11111111-0001-0001-0001-000000000006', true, '2024-02-14', 'Payment Plan', 7500, false, null, false, null, false, null, true, 7500, false, null, false, null),
  ('11111111-0001-0001-0001-000000000007', false, null, null, null, false, null, false, null, false, null, false, null, false, null, false, null),
  ('11111111-0001-0001-0001-000000000008', true, '2024-02-23', 'PIF', 6200, false, null, true, 6200, false, null, false, null, false, null, false, null),
  ('11111111-0001-0001-0001-000000000009', false, null, null, null, false, null, false, null, false, null, false, null, false, null, false, null),
  ('11111111-0001-0001-0001-000000000010', true, '2024-03-05', 'PIF', 3800, false, null, false, null, true, 3800, false, null, false, null, false, null),
  ('11111111-0001-0001-0001-000000000011', true, '2024-03-13', 'Payment Plan', 4800, true, 4800, false, null, false, null, false, null, false, null, false, null),
  ('11111111-0001-0001-0001-000000000012', true, '2024-03-17', 'PIF', 2900, false, null, false, null, false, null, false, null, false, null, false, null),
  ('11111111-0001-0001-0001-000000000014', true, '2024-03-27', 'PIF', 7500, false, null, false, null, false, null, true, 7500, false, null, false, null),
  ('11111111-0001-0001-0001-000000000015', true, '2024-03-31', 'Payment Plan', 5800, false, null, false, null, false, null, false, null, false, null, false, null),
  ('11111111-0001-0001-0001-000000000016', true, '2024-04-10', 'PIF', 4800, true, 4800, false, null, false, null, false, null, false, null, false, null),
  ('11111111-0001-0001-0001-000000000017', true, '2024-04-17', 'PIF', 6200, false, null, true, 6200, false, null, false, null, false, null, false, null),
  ('11111111-0001-0001-0001-000000000020', true, '2024-05-04', 'Payment Plan', 4800, true, 4800, false, null, false, null, false, null, false, null, false, null);

-- ============================================================
-- Care Phases
-- ============================================================
insert into care_phases (patient_id, phase_type, completion_date, showed_up, signed_up_next, frequency, pif_price) values
  ('11111111-0001-0001-0001-000000000001', 'initial', '2024-03-15', true, true, '3x/week', 4800),
  ('11111111-0001-0001-0001-000000000002', 'initial', '2024-04-01', true, true, '3x/week', 6200),
  ('11111111-0001-0001-0001-000000000003', 'initial', '2024-04-10', true, false, '2x/week', 5400),
  ('11111111-0001-0001-0001-000000000004', 'initial', '2024-03-20', true, true, '2x/week', 3800),
  ('11111111-0001-0001-0001-000000000005', 'initial', '2024-04-15', true, true, '2x/week', 4200),
  ('11111111-0001-0001-0001-000000000006', 'initial', '2024-04-20', true, false, '3x/week', 7500),
  ('11111111-0001-0001-0001-000000000008', 'initial', '2024-05-01', true, true, '3x/week', 6200),
  ('11111111-0001-0001-0001-000000000010', 'initial', '2024-04-25', true, true, '2x/week', 3800),
  ('11111111-0001-0001-0001-000000000001', 'corrective', '2024-07-01', true, true, '2x/week', 3600),
  ('11111111-0001-0001-0001-000000000002', 'corrective', '2024-07-20', true, true, '2x/week', 4800),
  ('11111111-0001-0001-0001-000000000004', 'corrective', '2024-06-10', true, true, '1x/week', 2400),
  ('11111111-0001-0001-0001-000000000001', 'wellness', null, null, null, '1x/month', 1200),
  ('11111111-0001-0001-0001-000000000002', 'wellness', null, null, null, '1x/month', 1500);

-- ============================================================
-- Dropouts
-- ============================================================
insert into dropouts (patient_id, dropout_number, dropout_date, phase_of_care, visits_completed, amount_done, reason) values
  ('11111111-0001-0001-0001-000000000003', 1, '2024-05-15', 'Corrective', 12, 2700, 'Moved out of area'),
  ('11111111-0001-0001-0001-000000000006', 1, '2024-05-10', 'Corrective', 8, 2000, 'Financial reasons'),
  ('11111111-0001-0001-0001-000000000009', 1, '2024-03-15', 'Initial', 3, 600, 'No longer interested after Day 2 no-show');

-- ============================================================
-- Testimonials
-- ============================================================
insert into testimonials (patient_id, google_review_date, google_review_assignment, video_testimonial_date) values
  ('11111111-0001-0001-0001-000000000001', '2024-04-01', 'Dr. Smith', '2024-05-01'),
  ('11111111-0001-0001-0001-000000000002', '2024-04-15', 'Sarah', null),
  ('11111111-0001-0001-0001-000000000004', '2024-04-20', 'Dr. Smith', null),
  ('11111111-0001-0001-0001-000000000005', '2024-05-01', 'Mike', '2024-05-15'),
  ('11111111-0001-0001-0001-000000000008', '2024-06-01', 'Sarah', null);

-- ============================================================
-- Daily Metrics (PME Data) — 30 days of sample data
-- ============================================================
insert into daily_metrics (date, people_on_schedule, total_patient_visits, show_up_pct, avg_wait_time_min, slots_non_hormone, slots_hormone, slots_new_patient, slots_day2_non_hormone, slots_day2_hormone, slots_day2_total, slots_prof) values
  ('2024-04-01', 28, 25, 89.3, 8, 20, 8, 4, 6, 2, 8, 3),
  ('2024-04-02', 30, 27, 90.0, 7, 22, 8, 3, 5, 3, 8, 4),
  ('2024-04-03', 25, 23, 92.0, 6, 19, 6, 4, 4, 2, 6, 3),
  ('2024-04-04', 32, 28, 87.5, 9, 24, 8, 5, 7, 1, 8, 4),
  ('2024-04-05', 20, 18, 90.0, 5, 15, 5, 2, 3, 2, 5, 2),
  ('2024-04-08', 29, 26, 89.7, 8, 21, 8, 4, 6, 2, 8, 3),
  ('2024-04-09', 31, 29, 93.5, 6, 23, 8, 3, 5, 3, 8, 4),
  ('2024-04-10', 27, 24, 88.9, 7, 20, 7, 4, 5, 2, 7, 3),
  ('2024-04-11', 33, 30, 90.9, 8, 25, 8, 5, 7, 1, 8, 5),
  ('2024-04-12', 22, 20, 90.9, 6, 16, 6, 3, 4, 2, 6, 2),
  ('2024-04-15', 28, 26, 92.9, 7, 21, 7, 4, 5, 2, 7, 3),
  ('2024-04-16', 30, 28, 93.3, 6, 22, 8, 3, 6, 2, 8, 4),
  ('2024-04-17', 26, 23, 88.5, 8, 19, 7, 4, 4, 3, 7, 3),
  ('2024-04-18', 34, 31, 91.2, 9, 26, 8, 5, 7, 1, 8, 5),
  ('2024-04-19', 21, 19, 90.5, 5, 15, 6, 2, 4, 2, 6, 2),
  ('2024-04-22', 29, 27, 93.1, 7, 22, 7, 4, 5, 2, 7, 3),
  ('2024-04-23', 31, 28, 90.3, 8, 23, 8, 3, 6, 2, 8, 4),
  ('2024-04-24', 25, 22, 88.0, 7, 18, 7, 4, 4, 3, 7, 3),
  ('2024-04-25', 35, 32, 91.4, 10, 27, 8, 5, 8, 0, 8, 5),
  ('2024-04-26', 23, 21, 91.3, 6, 17, 6, 3, 4, 2, 6, 2),
  ('2024-04-29', 30, 27, 90.0, 8, 22, 8, 4, 6, 2, 8, 3),
  ('2024-04-30', 32, 29, 90.6, 7, 24, 8, 3, 6, 2, 8, 4),
  ('2024-05-01', 28, 25, 89.3, 8, 20, 8, 4, 5, 3, 8, 3),
  ('2024-05-02', 33, 30, 90.9, 8, 25, 8, 5, 7, 1, 8, 5),
  ('2024-05-03', 22, 20, 90.9, 6, 16, 6, 2, 4, 2, 6, 2),
  ('2024-05-06', 29, 27, 93.1, 7, 21, 8, 4, 5, 3, 8, 3),
  ('2024-05-07', 31, 28, 90.3, 6, 23, 8, 3, 6, 2, 8, 4),
  ('2024-05-08', 26, 24, 92.3, 7, 20, 6, 4, 5, 1, 6, 3),
  ('2024-05-09', 34, 31, 91.2, 9, 26, 8, 5, 7, 1, 8, 5),
  ('2024-05-10', 20, 18, 90.0, 5, 14, 6, 2, 4, 2, 6, 2);

-- ============================================================
-- Marketing Expenses
-- ============================================================
insert into marketing_expenses (date, reference_type, reference, marketing_amount, tm_hours, hours_amount, leads_count, notes) values
  ('2024-01-01', 'Google Ad', 'Google Search - Neuropathy', 800, 0, 0, 12, 'Monthly Google Ads budget'),
  ('2024-01-01', 'Facebook Ad', 'Facebook - Weight Loss', 500, 0, 0, 8, 'January Facebook campaign'),
  ('2024-01-15', 'Health Talk', 'Monthly HT - Jan', 0, 4, 120, 5, 'Venue cost covered by office'),
  ('2024-02-01', 'Google Ad', 'Google Search - Neuropathy', 800, 0, 0, 14, 'February Google Ads'),
  ('2024-02-01', 'Facebook Ad', 'Facebook - Chiropractic', 600, 0, 0, 9, 'February Facebook campaign'),
  ('2024-02-19', 'Health Talk', 'Monthly HT - Feb', 0, 4, 120, 7, 'February health talk'),
  ('2024-03-01', 'Google Ad', 'Google Search - Neuropathy', 800, 0, 0, 15, 'March Google Ads'),
  ('2024-03-01', 'Facebook Ad', 'Facebook - Hormones', 700, 0, 0, 11, 'March Facebook campaign - hormones'),
  ('2024-03-18', 'Health Talk', 'Monthly HT - Mar', 50, 4, 120, 6, 'March health talk - venue rental'),
  ('2024-04-01', 'Google Ad', 'Google Search - Neuropathy', 800, 0, 0, 13, 'April Google Ads'),
  ('2024-04-01', 'Facebook Ad', 'Facebook - Weight Loss', 500, 0, 0, 7, 'April Facebook campaign'),
  ('2024-04-15', 'Health Talk', 'Monthly HT - Apr', 0, 4, 120, 8, 'April health talk'),
  ('2024-05-01', 'Google Ad', 'Google Search - Neuropathy', 900, 0, 0, 16, 'May Google Ads - increased budget'),
  ('2024-05-01', 'Facebook Ad', 'Facebook - Chiropractic', 600, 0, 0, 10, 'May Facebook campaign');
