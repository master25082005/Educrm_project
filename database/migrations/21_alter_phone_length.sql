-- Migration: 21_alter_phone_length.sql
-- Purpose:
--   Increase the maximum character length for phone number fields from 20 to 30 characters
--   in users, students, and telecallers tables to accommodate international formats and country codes.

ALTER TABLE public.users ALTER COLUMN phone TYPE VARCHAR(30);
ALTER TABLE public.students ALTER COLUMN phone TYPE VARCHAR(30);
ALTER TABLE public.telecallers ALTER COLUMN phone TYPE VARCHAR(30);
