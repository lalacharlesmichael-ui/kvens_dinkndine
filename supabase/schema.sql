-- ============================================================================
-- APS PICKLEZONE / KVENZ PLACE PICKLEBALL COURT DATABASE MASTER SCHEMA & SEED DATA
-- Complete PostgreSQL / Supabase Schema (Clean Table Drop + Fresh Recreation + Open RLS + Seeds)
-- ============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- DROP OLD TABLES TO ENSURE CLEAN RECREATION WITHOUT COLUMN CONFLICTS
DROP TABLE IF EXISTS public.payment_proofs CASCADE;
DROP TABLE IF EXISTS public.reservations CASCADE;
DROP TABLE IF EXISTS public.courts CASCADE;
DROP TABLE IF EXISTS public.facility_settings CASCADE;
DROP TABLE IF EXISTS public.announcements CASCADE;
DROP TABLE IF EXISTS public.audit_logs CASCADE;
DROP TABLE IF EXISTS public.open_play_sessions CASCADE;
DROP TABLE IF EXISTS public.matchmaking_requests CASCADE;
DROP TABLE IF EXISTS public.match_results CASCADE;
DROP TABLE IF EXISTS public.clubs CASCADE;
DROP TABLE IF EXISTS public.tournaments CASCADE;
DROP TABLE IF EXISTS public.facility_events CASCADE;

-- 2. PROFILES TABLE (Linked to Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  phone_number TEXT,
  gender TEXT,
  age_range TEXT,
  skill_level TEXT DEFAULT 'Intermediate',
  playing_level NUMERIC(3,1) DEFAULT 3.0,
  preferred_format TEXT DEFAULT 'Doubles',
  preferred_hand TEXT DEFAULT 'Right',
  location_barangay TEXT,
  bio TEXT,
  availability JSONB DEFAULT '{"weekdays": ["Evening (5 PM - 9 PM)"], "weekends": ["Morning (7 AM - 11 AM)", "Afternoon (2 PM - 6 PM)"]}'::jsonb,
  role TEXT DEFAULT 'player',
  club_name TEXT,
  is_verified_player BOOLEAN DEFAULT FALSE,
  matches_played INT DEFAULT 0,
  matches_won INT DEFAULT 0,
  achievements TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. COURTS TABLE
CREATE TABLE public.courts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  number INT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  surface_type TEXT DEFAULT 'Outdoor Acrylic',
  type TEXT DEFAULT 'Covered',
  hourly_rate NUMERIC(10,2) NOT NULL DEFAULT 350.00,
  peak_hourly_rate NUMERIC(10,2) NOT NULL DEFAULT 500.00,
  image_url TEXT,
  status TEXT DEFAULT 'active',
  current_occupancy_status TEXT DEFAULT 'AVAILABLE',
  operating_schedule TEXT DEFAULT '06:00 - 22:00',
  description TEXT,
  features TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. RESERVATIONS TABLE
CREATE TABLE public.reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id TEXT UNIQUE NOT NULL,
  court_id TEXT,
  court_name TEXT NOT NULL,
  user_id TEXT,
  user_name TEXT NOT NULL,
  user_phone TEXT,
  reservation_date DATE NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  duration_hours NUMERIC(4,2) DEFAULT 1.0,
  total_amount NUMERIC(10,2) NOT NULL,
  payment_method TEXT DEFAULT 'GCash',
  payment_status TEXT DEFAULT 'pending_verification',
  booking_status TEXT DEFAULT 'confirmed',
  check_in_code TEXT UNIQUE NOT NULL,
  equipment_rental JSONB DEFAULT '{"paddles": 0, "balls": 0}'::jsonb,
  notes TEXT,
  payment_proof_url TEXT,
  payment_ref_no TEXT,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. PAYMENT PROOFS TABLE
CREATE TABLE public.payment_proofs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id TEXT,
  user_id TEXT,
  user_name TEXT,
  receipt_url TEXT NOT NULL,
  reference_number TEXT NOT NULL,
  amount_paid NUMERIC(10,2) NOT NULL,
  status TEXT DEFAULT 'pending',
  rejection_reason TEXT,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  verified_at TIMESTAMPTZ
);

-- 6. FACILITY SETTINGS TABLE
CREATE TABLE public.facility_settings (
  id INT PRIMARY KEY DEFAULT 1,
  facility_name TEXT DEFAULT 'KVENZ PLACE PICKLEBALL COURT INC',
  address TEXT DEFAULT 'Barangay Central, Quezon City',
  location TEXT DEFAULT 'Barangay Central, Quezon City',
  contact_phone TEXT DEFAULT '+63 917 888 7425',
  gcash_number TEXT DEFAULT '0917-888-7425',
  gcash_account_name TEXT DEFAULT 'KVENZ PLACE PICKLEBALL COURT INC',
  maya_number TEXT DEFAULT '0917-888-7425',
  maya_account_name TEXT DEFAULT 'KVENZ PLACE PICKLEBALL COURT INC',
  bank_name TEXT DEFAULT 'BDO Unibank',
  bank_account_number TEXT DEFAULT '001234567890',
  bank_account_name TEXT DEFAULT 'KVENZ PLACE PICKLEBALL COURT INC',
  opening_time TEXT DEFAULT '06:00',
  closing_time TEXT DEFAULT '22:00',
  peak_start_time TEXT DEFAULT '17:00',
  peak_end_time TEXT DEFAULT '21:00',
  min_booking_duration_hours INT DEFAULT 1,
  max_booking_duration_hours INT DEFAULT 4,
  advance_booking_days INT DEFAULT 14,
  cancellation_grace_hours INT DEFAULT 12,
  check_in_grace_minutes INT DEFAULT 15,
  base_hourly_rate NUMERIC(10,2) DEFAULT 350.00,
  peak_multiplier NUMERIC(4,2) DEFAULT 1.30,
  open_play_session_rate NUMERIC(10,2) DEFAULT 150.00,
  enabled_payment_methods TEXT[] DEFAULT ARRAY['GCash', 'Maya', 'Bank Transfer', 'Cash']::TEXT[],
  cancellation_policy TEXT DEFAULT 'Full refund if cancelled 24+ hours prior.',
  tournament_categories TEXT[] DEFAULT ARRAY['Men''s Singles', 'Women''s Singles', 'Men''s Doubles', 'Women''s Doubles', 'Mixed Doubles']::TEXT[],
  achievements_enabled BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT single_row_settings CHECK (id = 1)
);

-- 7. ANNOUNCEMENTS TABLE
CREATE TABLE public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  type TEXT DEFAULT 'info',
  date DATE DEFAULT CURRENT_DATE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. AUDIT LOGS TABLE
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id TEXT,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- 9. OPEN PLAY SESSIONS TABLE
CREATE TABLE public.open_play_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  court_id TEXT,
  court_name TEXT,
  title TEXT NOT NULL,
  session_date DATE NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  skill_level TEXT DEFAULT 'Intermediate',
  min_level NUMERIC(3,1),
  max_level NUMERIC(3,1),
  max_players INT NOT NULL DEFAULT 16,
  current_players INT DEFAULT 0,
  participant_ids TEXT[],
  participant_avatars TEXT[],
  participant_categories TEXT[],
  waitlist_ids TEXT[],
  waitlist_avatars TEXT[],
  entry_fee NUMERIC(10,2) DEFAULT 200.00,
  format_type TEXT DEFAULT 'Open Rotation',
  organizer_name TEXT,
  host_name TEXT,
  description TEXT,
  rules TEXT[],
  club_id TEXT,
  status TEXT DEFAULT 'scheduled',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. MATCHMAKING REQUESTS TABLE
CREATE TABLE public.matchmaking_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id TEXT,
  creator_name TEXT NOT NULL,
  creator_avatar TEXT,
  skill_level TEXT DEFAULT 'Intermediate',
  creator_level NUMERIC(3,1) DEFAULT 3.5,
  format TEXT DEFAULT 'Doubles',
  match_type TEXT DEFAULT 'Competitive',
  preferred_date DATE NOT NULL,
  preferred_time TEXT NOT NULL,
  location_barangay TEXT,
  club_name TEXT,
  court_name TEXT,
  notes TEXT,
  status TEXT DEFAULT 'Open',
  applicants JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. MATCH RESULTS TABLE
CREATE TABLE public.match_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_type TEXT DEFAULT 'Casual',
  format TEXT DEFAULT 'Doubles',
  match_date DATE NOT NULL,
  team1 JSONB NOT NULL DEFAULT '{"players": [], "playerIds": [], "scores": []}'::jsonb,
  team2 JSONB NOT NULL DEFAULT '{"players": [], "playerIds": [], "scores": []}'::jsonb,
  winner_team INT DEFAULT 1,
  verified BOOLEAN DEFAULT TRUE,
  submitted_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. CLUBS TABLE
CREATE TABLE public.clubs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  logo_url TEXT,
  banner_url TEXT,
  owner_name TEXT,
  location_barangay TEXT,
  founded_date DATE DEFAULT CURRENT_DATE,
  skill_focus TEXT DEFAULT 'Intermediate',
  member_count INT DEFAULT 1,
  members JSONB DEFAULT '[]'::jsonb,
  pending_requests JSONB DEFAULT '[]'::jsonb,
  requires_approval BOOLEAN DEFAULT TRUE,
  is_joined BOOLEAN DEFAULT FALSE,
  events TEXT[] DEFAULT ARRAY[]::TEXT[],
  tournaments TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. TOURNAMENTS TABLE
CREATE TABLE public.tournaments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  cover_image TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  registration_deadline DATE NOT NULL,
  venue TEXT DEFAULT 'KVENZ PLACE Pickleball Court',
  categories TEXT[] DEFAULT ARRAY['Men''s Doubles', 'Women''s Doubles', 'Mixed Doubles']::TEXT[],
  format TEXT DEFAULT 'Single Elimination',
  max_teams INT DEFAULT 16,
  registered_teams_count INT DEFAULT 0,
  registered_teams TEXT[] DEFAULT ARRAY[]::TEXT[],
  teams JSONB DEFAULT '[]'::jsonb,
  entry_fee NUMERIC(10,2) DEFAULT 500.00,
  prize_pool NUMERIC(10,2) DEFAULT 25000.00,
  prize_info TEXT,
  organizer TEXT,
  status TEXT DEFAULT 'upcoming',
  matches JSONB DEFAULT '[]'::jsonb,
  rules TEXT[] DEFAULT ARRAY[]::TEXT[],
  player_of_week_id TEXT,
  club_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. FACILITY EVENTS TABLE
CREATE TABLE public.facility_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  event_date DATE NOT NULL,
  type TEXT DEFAULT 'Social Play',
  cover_image TEXT,
  organizer TEXT,
  time TEXT,
  location TEXT,
  capacity INT DEFAULT 20,
  registered_count INT DEFAULT 0,
  participants JSONB DEFAULT '[]'::jsonb,
  registration_fee NUMERIC(10,2) DEFAULT 0.00,
  registration_status TEXT DEFAULT 'Open',
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  category TEXT DEFAULT 'Social Mixer',
  entry_fee NUMERIC(10,2) DEFAULT 0.00,
  max_participants INT DEFAULT 30,
  current_participants INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS POLICIES FOR ALL TABLES (ENABLE ALL APP INSERTS, UPDATES & READS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "profiles_open" ON public.profiles;
CREATE POLICY "profiles_open" ON public.profiles FOR ALL USING (true);

ALTER TABLE public.courts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "courts_open" ON public.courts;
CREATE POLICY "courts_open" ON public.courts FOR ALL USING (true);

ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "reservations_open" ON public.reservations;
CREATE POLICY "reservations_open" ON public.reservations FOR ALL USING (true);

ALTER TABLE public.payment_proofs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "payment_proofs_open" ON public.payment_proofs;
CREATE POLICY "payment_proofs_open" ON public.payment_proofs FOR ALL USING (true);

ALTER TABLE public.facility_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "facility_settings_open" ON public.facility_settings;
CREATE POLICY "facility_settings_open" ON public.facility_settings FOR ALL USING (true);

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "announcements_open" ON public.announcements;
CREATE POLICY "announcements_open" ON public.announcements FOR ALL USING (true);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "audit_logs_open" ON public.audit_logs;
CREATE POLICY "audit_logs_open" ON public.audit_logs FOR ALL USING (true);

ALTER TABLE public.open_play_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "open_play_sessions_open" ON public.open_play_sessions;
CREATE POLICY "open_play_sessions_open" ON public.open_play_sessions FOR ALL USING (true);

ALTER TABLE public.matchmaking_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "matchmaking_requests_open" ON public.matchmaking_requests;
CREATE POLICY "matchmaking_requests_open" ON public.matchmaking_requests FOR ALL USING (true);

ALTER TABLE public.match_results ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "match_results_open" ON public.match_results;
CREATE POLICY "match_results_open" ON public.match_results FOR ALL USING (true);

ALTER TABLE public.clubs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "clubs_open" ON public.clubs;
CREATE POLICY "clubs_open" ON public.clubs FOR ALL USING (true);

ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "tournaments_open" ON public.tournaments;
CREATE POLICY "tournaments_open" ON public.tournaments FOR ALL USING (true);

ALTER TABLE public.facility_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "facility_events_open" ON public.facility_events;
CREATE POLICY "facility_events_open" ON public.facility_events FOR ALL USING (true);

ALTER TABLE public.profiles REPLICA IDENTITY FULL;
ALTER TABLE public.courts REPLICA IDENTITY FULL;
ALTER TABLE public.reservations REPLICA IDENTITY FULL;
ALTER TABLE public.payment_proofs REPLICA IDENTITY FULL;
ALTER TABLE public.facility_settings REPLICA IDENTITY FULL;
ALTER TABLE public.announcements REPLICA IDENTITY FULL;
ALTER TABLE public.audit_logs REPLICA IDENTITY FULL;
ALTER TABLE public.open_play_sessions REPLICA IDENTITY FULL;
ALTER TABLE public.matchmaking_requests REPLICA IDENTITY FULL;
ALTER TABLE public.match_results REPLICA IDENTITY FULL;
ALTER TABLE public.clubs REPLICA IDENTITY FULL;
ALTER TABLE public.tournaments REPLICA IDENTITY FULL;
ALTER TABLE public.facility_events REPLICA IDENTITY FULL;

DO $$
DECLARE
  realtime_tables TEXT[] := ARRAY[
    'profiles',
    'courts',
    'reservations',
    'payment_proofs',
    'facility_settings',
    'announcements',
    'audit_logs',
    'open_play_sessions',
    'matchmaking_requests',
    'match_results',
    'clubs',
    'tournaments',
    'facility_events'
  ];
  realtime_table TEXT;
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    FOREACH realtime_table IN ARRAY realtime_tables LOOP
      IF NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = realtime_table
      ) THEN
        EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', realtime_table);
      END IF;
    END LOOP;
  END IF;
END $$;

-- SEED FACILITY SETTINGS
INSERT INTO public.facility_settings (id, facility_name, location, gcash_number, gcash_account_name, maya_number, maya_account_name)
VALUES (1, 'KVENZ PLACE PICKLEBALL COURT INC', 'Barangay Central, Quezon City', '0917-888-7425', 'KVENZ PLACE', '0917-888-7425', 'KVENZ PLACE')
ON CONFLICT (id) DO NOTHING;

-- SEED COURTS 1 TO 4
INSERT INTO public.courts (number, name, surface_type, type, hourly_rate, peak_hourly_rate, image_url, status, current_occupancy_status)
VALUES 
  (1, 'Court 1', 'Pro Cushion Acrylic', 'Indoor', 400.00, 550.00, 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&q=80&w=800', 'active', 'AVAILABLE'),
  (2, 'Court 2', 'Flex-Grid Polymer', 'Covered', 350.00, 480.00, 'https://images.unsplash.com/photo-1626248801379-51a0748a5f96?auto=format&fit=crop&q=80&w=800', 'active', 'OCCUPIED'),
  (3, 'Court 3', 'Outdoor Hardcourt', 'Outdoor', 300.00, 420.00, 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&q=80&w=800', 'active', 'AVAILABLE'),
  (4, 'Court 4', 'Outdoor Hardcourt', 'Outdoor', 300.00, 420.00, 'https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&q=80&w=800', 'maintenance', 'MAINTENANCE')
ON CONFLICT (number) DO UPDATE SET
  name = EXCLUDED.name,
  hourly_rate = EXCLUDED.hourly_rate,
  peak_hourly_rate = EXCLUDED.peak_hourly_rate,
  image_url = EXCLUDED.image_url,
  status = EXCLUDED.status;

-- SEED ANNOUNCEMENTS
INSERT INTO public.announcements (title, content, type, is_active)
VALUES 
  ('Welcome to KVENZ PLACE Pickleball!', 'Book courts online, upload payment proofs for fast confirmation, and join open play sessions!', 'info', true),
  ('Tournament Registration Open!', 'Register now for the Metro Manila Pickleball Open 2025. Prize pool up to ₱25,000!', 'event', true)
ON CONFLICT DO NOTHING;

-- SEED ADMIN ACCOUNT
DO $$
DECLARE
  admin_uid UUID := 'a0000000-0000-0000-0000-000000000001';
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = admin_uid) THEN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    ) VALUES (
      admin_uid,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'admin@picklezone.com',
      crypt('adminmanager123', gen_salt('bf')),
      NOW(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"admin","username":"admin"}'::jsonb,
      NOW(),
      NOW()
    );

    INSERT INTO public.profiles (
      id, full_name, username, avatar_url, role, bio
    ) VALUES (
      admin_uid,
      'admin',
      'admin',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
      'facility_admin',
      'Facility Operations & Admin at KVENZ PLACE Pickleball Court.'
    ) ON CONFLICT (id) DO UPDATE SET role = 'facility_admin', full_name = 'admin', username = 'admin';
  END IF;
END $$;
