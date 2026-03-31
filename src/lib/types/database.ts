export type UserRole = 'admin' | 'doctor' | 'staff' | 'viewer'
export type PhaseType = 'initial' | 'corrective' | 'wellness'

// Row types defined up-front to avoid circular references in Database generic
export type Profile = {
  id: string
  name: string
  email: string
  role: UserRole
  created_at: string
}

export type Patient = {
  id: string
  first_name: string
  last_name: string
  patient_id_number: string | null
  reference_type: string | null
  reference: string | null
  reason: string | null
  individual_stopped_for_appointment: string | null
  booked_how: string | null
  skip_day_1: boolean
  first_contact_date: string | null
  created_at: string
  updated_at: string
}

export type Appointment = {
  id: string
  patient_id: string
  day_number: 1 | 2
  scheduled_date: string | null
  actual_date: string | null
  showed_up: boolean | null
  team_member_id: string | null
  appointment_length_min: number | null
  amount_paid: number | null
  appointment_type: string | null
  neuropathy: boolean
  chiropractic: boolean
  regenerative_medicine: boolean
  gut_health: boolean
  weight_loss: boolean
  hormones: boolean
  decompression: boolean
  knee: boolean
  shoulder: boolean
  shockwave: boolean
  not_applicable: boolean
  tm_day1_touch_point: string | null
  day1_close: boolean | null
  scheduled_day2: boolean | null
  reason_not_scheduled: string | null
  who_took_xrays: string | null
  created_at: string
}

export type CarePlanSignup = {
  id: string
  patient_id: string
  signed_up: boolean | null
  reason_not_signing_up: string | null
  sign_up_date: string | null
  payment_option: string | null
  pif_price_presented: number | null
  pif_price_picked: number | null
  neuropathy: boolean
  neuropathy_pif_price: number | null
  chiropractic: boolean
  chiropractic_pif_price: number | null
  regenerative_medicine: boolean
  regen_med_pif_price: number | null
  gut_health: boolean
  gut_health_pif_price: number | null
  weight_loss: boolean
  weight_loss_pif_price: number | null
  hormones: boolean
  hormones_pif_price: number | null
  decompression: boolean
  decompression_pif_price: number | null
  knee: boolean
  knee_pif_price: number | null
  shoulder: boolean
  shoulder_pif_price: number | null
  shockwave: boolean
  shockwave_pif_price: number | null
  other_pif_price: number | null
  wellness_kit: boolean
  wellness_kit_pif_price: number | null
  not_applicable: boolean
  created_at: string
}

export type CarePhase = {
  id: string
  patient_id: string
  phase_type: PhaseType
  completion_date: string | null
  showed_up: boolean | null
  signed_up_next: boolean | null
  reason_not_signing_up: string | null
  frequency: string | null
  team_member_id: string | null
  payment_option: string | null
  pif_price: number | null
  created_at: string
}

export type Dropout = {
  id: string
  patient_id: string
  dropout_number: 1 | 2
  dropout_date: string | null
  phase_of_care: string | null
  visits_completed: number | null
  amount_done: number | null
  amount_not_completed: number | null
  reason: string | null
  created_at: string
}

export type Testimonial = {
  id: string
  patient_id: string
  google_review_date: string | null
  google_review_assignment: string | null
  video_testimonial_date: string | null
  video_testimonial_assignment: string | null
  written_testimonial_date: string | null
  written_testimonial_assignment: string | null
  created_at: string
}

export type DailyMetric = {
  id: string
  date: string
  people_on_schedule: number | null
  total_patient_visits: number | null
  show_up_pct: number | null
  avg_wait_time_min: number | null
  time_available: string | null
  slots_non_hormone: number | null
  slots_hormone: number | null
  slots_new_patient: number | null
  slots_day2_non_hormone: number | null
  slots_day2_hormone: number | null
  slots_day2_total: number | null
  slots_prof: number | null
  created_at: string
}

export type TeamMemberActivity = {
  id: string
  date: string
  employee_id: string
  niches_discussed: number | null
  gift_of_health_sold: number | null
  google_reviews_asked: number | null
  video_testimonials_asked: number | null
  ht_asks: number | null
  ht_completed: number | null
  adjustments: number | null
  re_evals: number | null
  re_exams: number | null
  dollar_amount: number | null
  patient_name: string | null
  product: string | null
  hour_adjustment: number | null
  created_at: string
}

export type MarketingExpense = {
  id: string
  date: string
  reference_type: string | null
  reference: string | null
  marketing_amount: number | null
  tm_hours: number | null
  hours_amount: number | null
  total: number | null
  leads_count: number | null
  notes: string | null
  created_at: string
}

export type Niche = {
  id: string
  name: string
  slug: string
  description: string | null
  color: string
  is_active: boolean
  sort_order: number
  created_at: string
}

export type CarePlanTemplate = {
  id: string
  name: string
  description: string | null
  base_price: number | null
  is_active: boolean
  sort_order: number
  created_at: string
}

export type CarePlanTemplateNiche = {
  id: string
  template_id: string
  niche_id: string
  default_price: number | null
  default_frequency: string | null
}

export type PatientCarePlan = {
  id: string
  patient_id: string
  template_id: string | null
  status: string
  signed_up: boolean | null
  reason_not_signing_up: string | null
  sign_up_date: string | null
  payment_option: string | null
  total_price: number | null
  signed_up_by: string | null
  created_at: string
}

export type PatientCarePlanNiche = {
  id: string
  patient_care_plan_id: string
  niche_id: string
  price: number | null
}

export type PatientPhase = {
  id: string
  patient_care_plan_id: string
  phase_type: PhaseType
  start_date: string | null
  completion_date: string | null
  showed_up: boolean | null
  signed_up_next: boolean | null
  reason_not_signing_up: string | null
  frequency: string | null
  team_member_id: string | null
  payment_option: string | null
  pif_price: number | null
  created_at: string
}

export type AppSetting = {
  key: string
  value: string | null
  updated_at: string
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'created_at'>
        Update: Partial<Omit<Profile, 'created_at'>>
      }
      patients: {
        Row: Patient
        Insert: Omit<Patient, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Patient, 'id' | 'created_at' | 'updated_at'>>
      }
      appointments: {
        Row: Appointment
        Insert: Omit<Appointment, 'id' | 'created_at'>
        Update: Partial<Omit<Appointment, 'id' | 'created_at'>>
      }
      care_plan_signups: {
        Row: CarePlanSignup
        Insert: Omit<CarePlanSignup, 'id' | 'created_at'>
        Update: Partial<Omit<CarePlanSignup, 'id' | 'created_at'>>
      }
      care_phases: {
        Row: CarePhase
        Insert: Omit<CarePhase, 'id' | 'created_at'>
        Update: Partial<Omit<CarePhase, 'id' | 'created_at'>>
      }
      dropouts: {
        Row: Dropout
        Insert: Omit<Dropout, 'id' | 'created_at'>
        Update: Partial<Omit<Dropout, 'id' | 'created_at'>>
      }
      testimonials: {
        Row: Testimonial
        Insert: Omit<Testimonial, 'id' | 'created_at'>
        Update: Partial<Omit<Testimonial, 'id' | 'created_at'>>
      }
      daily_metrics: {
        Row: DailyMetric
        Insert: Omit<DailyMetric, 'id' | 'created_at'>
        Update: Partial<Omit<DailyMetric, 'id' | 'created_at'>>
      }
      team_member_activity: {
        Row: TeamMemberActivity
        Insert: Omit<TeamMemberActivity, 'id' | 'created_at'>
        Update: Partial<Omit<TeamMemberActivity, 'id' | 'created_at'>>
      }
      marketing_expenses: {
        Row: MarketingExpense
        Insert: Omit<MarketingExpense, 'id' | 'created_at'>
        Update: Partial<Omit<MarketingExpense, 'id' | 'created_at'>>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      user_role: UserRole
      phase_type: PhaseType
    }
    CompositeTypes: Record<string, never>
  }
}
