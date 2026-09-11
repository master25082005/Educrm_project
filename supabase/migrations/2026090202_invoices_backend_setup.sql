-- =========================================================================
-- Migration: 20260902_invoices_backend_setup.sql
-- Description: Enhances public.invoices table for Educational ERP Invoicing
-- =========================================================================

-- 1. Enhance public.invoices table with additional ERP fields
ALTER TABLE public.invoices 
  ADD COLUMN IF NOT EXISTS academic_year VARCHAR DEFAULT '2025 - 2026',
  ADD COLUMN IF NOT EXISTS invoice_type VARCHAR DEFAULT 'Fee Invoice',
  ADD COLUMN IF NOT EXISTS payment_terms VARCHAR DEFAULT 'Due on Receipt',
  ADD COLUMN IF NOT EXISTS reference_no VARCHAR,
  ADD COLUMN IF NOT EXISTS subtotal NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tax NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS terms TEXT,
  ADD COLUMN IF NOT EXISTS items JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS institute_id INTEGER,
  ADD COLUMN IF NOT EXISTS created_by VARCHAR,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- 2. Concurrency-safe Invoice Number Sequence & Generation Function
CREATE SEQUENCE IF NOT EXISTS invoice_number_seq START WITH 1 INCREMENT BY 1;

CREATE OR REPLACE FUNCTION generate_invoice_number()
RETURNS VARCHAR AS $$
DECLARE
  next_val BIGINT;
  curr_year VARCHAR;
  formatted_num VARCHAR;
BEGIN
  SELECT nextval('invoice_number_seq') INTO next_val;
  curr_year := to_char(CURRENT_DATE, 'YYYY');
  formatted_num := 'INV-' || curr_year || '-' || lpad(next_val::TEXT, 4, '0');
  
  -- Prevent any collision with existing invoice IDs
  WHILE EXISTS (SELECT 1 FROM public.invoices WHERE id = formatted_num) LOOP
    SELECT nextval('invoice_number_seq') INTO next_val;
    formatted_num := 'INV-' || curr_year || '-' || lpad(next_val::TEXT, 4, '0');
  END LOOP;
  
  RETURN formatted_num;
END;
$$ LANGUAGE plpgsql;

-- 3. Row Level Security on public.invoices
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'invoices' AND policyname = 'Allow authenticated read invoices'
  ) THEN
    CREATE POLICY "Allow authenticated read invoices" 
      ON public.invoices FOR SELECT 
      TO authenticated, anon 
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'invoices' AND policyname = 'Allow authenticated insert invoices'
  ) THEN
    CREATE POLICY "Allow authenticated insert invoices" 
      ON public.invoices FOR INSERT 
      TO authenticated, anon 
      WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'invoices' AND policyname = 'Allow authenticated update invoices'
  ) THEN
    CREATE POLICY "Allow authenticated update invoices" 
      ON public.invoices FOR UPDATE 
      TO authenticated, anon 
      USING (true);
  END IF;
END $$;
