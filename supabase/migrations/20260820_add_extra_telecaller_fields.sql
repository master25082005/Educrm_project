-- Migration: Add extra fields to public.telecallers table
ALTER TABLE public.telecallers ADD COLUMN IF NOT EXISTS dob DATE;
ALTER TABLE public.telecallers ADD COLUMN IF NOT EXISTS gender VARCHAR(20);
ALTER TABLE public.telecallers ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE public.telecallers ADD COLUMN IF NOT EXISTS doj DATE;
ALTER TABLE public.telecallers ADD COLUMN IF NOT EXISTS employee_id VARCHAR(50);
ALTER TABLE public.telecallers ADD COLUMN IF NOT EXISTS work_location VARCHAR(100);
ALTER TABLE public.telecallers ADD COLUMN IF NOT EXISTS reporting_manager VARCHAR(100);
ALTER TABLE public.telecallers ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE public.telecallers ADD COLUMN IF NOT EXISTS designation VARCHAR(50);
