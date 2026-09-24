-- Migration: Add address, phone, email, manager_user_id, contact_person columns to public.branches
ALTER TABLE public.branches
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS manager_user_id UUID,
  ADD COLUMN IF NOT EXISTS contact_person TEXT;

-- Create index on institute_id and code for fast lookup
CREATE INDEX IF NOT EXISTS idx_branches_institute_id ON public.branches(institute_id);
CREATE INDEX IF NOT EXISTS idx_branches_code ON public.branches(code);
CREATE INDEX IF NOT EXISTS idx_branches_manager_user_id ON public.branches(manager_user_id);
