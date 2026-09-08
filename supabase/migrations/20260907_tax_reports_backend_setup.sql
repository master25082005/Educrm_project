-- =========================================================================
-- Migration: 20260907_tax_reports_backend_setup.sql
-- Description: Enhances financial tables with institute_id and indexes for Tax Reports
-- =========================================================================

-- 1. Ensure institute_id exists on public.expenses
ALTER TABLE public.expenses
  ADD COLUMN IF NOT EXISTS institute_id INTEGER REFERENCES public.institutes(id);

-- 2. Ensure institute_id exists on public.fee_collections
ALTER TABLE public.fee_collections
  ADD COLUMN IF NOT EXISTS institute_id INTEGER REFERENCES public.institutes(id);

-- 3. Performance Indexes for Tax and Financial Reporting Queries
CREATE INDEX IF NOT EXISTS idx_invoices_institute_date ON public.invoices(institute_id, date);
CREATE INDEX IF NOT EXISTS idx_invoices_institute_status ON public.invoices(institute_id, status);

CREATE INDEX IF NOT EXISTS idx_expenses_institute_date ON public.expenses(institute_id, date);
CREATE INDEX IF NOT EXISTS idx_expenses_institute_status ON public.expenses(institute_id, status);

CREATE INDEX IF NOT EXISTS idx_fee_collections_institute_date ON public.fee_collections(institute_id, date);
CREATE INDEX IF NOT EXISTS idx_fee_collections_institute_status ON public.fee_collections(institute_id, status);

CREATE INDEX IF NOT EXISTS idx_adjustments_institute_date ON public.adjustments(institute_id, date);
CREATE INDEX IF NOT EXISTS idx_adjustments_institute_status ON public.adjustments(institute_id, status);

CREATE INDEX IF NOT EXISTS idx_journal_entries_institute_date ON public.journal_entries(institute_id, entry_date);

-- 4. Ensure RLS policies exist and are permissive for authenticated users
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_collections ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'expenses' AND policyname = 'Allow authenticated read expenses'
  ) THEN
    CREATE POLICY "Allow authenticated read expenses"
      ON public.expenses FOR SELECT
      TO authenticated, anon
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'fee_collections' AND policyname = 'Allow authenticated read fee_collections'
  ) THEN
    CREATE POLICY "Allow authenticated read fee_collections"
      ON public.fee_collections FOR SELECT
      TO authenticated, anon
      USING (true);
  END IF;
END $$;
