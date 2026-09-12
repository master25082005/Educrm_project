-- Migration: 2026091201_add_account_status_to_users.sql
-- Adds account_status column to public.users to support administrative Account Hold functionality.

ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS account_status VARCHAR(50) DEFAULT 'Active';

-- Backfill any null records to Active
UPDATE public.users 
SET account_status = 'Active' 
WHERE account_status IS NULL;

-- Performance index for filtering users by institute and account status
CREATE INDEX IF NOT EXISTS idx_users_institute_account_status 
ON public.users (institute_id, account_status);
