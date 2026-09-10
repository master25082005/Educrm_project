-- Migration: Add student_capacity, user_capacity, and logo_url columns to public.institutes

ALTER TABLE public.institutes
  ADD COLUMN IF NOT EXISTS student_capacity INTEGER DEFAULT 50,
  ADD COLUMN IF NOT EXISTS user_capacity INTEGER DEFAULT 5,
  ADD COLUMN IF NOT EXISTS logo_url TEXT;

NOTIFY pgrst, 'reload schema';
