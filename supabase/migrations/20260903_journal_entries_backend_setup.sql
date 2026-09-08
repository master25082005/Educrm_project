-- Migration: 20260903_journal_entries_backend_setup.sql
-- Description: Comprehensive database schema, sequence, atomic RPC function, indexes, and RLS for Journal Entries module.

-- 1. Enhance public.journal_entries table
ALTER TABLE public.journal_entries
  ADD COLUMN IF NOT EXISTS entry_number VARCHAR(100),
  ADD COLUMN IF NOT EXISTS entry_date DATE,
  ADD COLUMN IF NOT EXISTS currency VARCHAR(50) DEFAULT 'INR',
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS institute_id INTEGER REFERENCES public.institutes(id),
  ADD COLUMN IF NOT EXISTS created_by VARCHAR(100),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 2. Create public.journal_entry_lines table
CREATE TABLE IF NOT EXISTS public.journal_entry_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_entry_id VARCHAR(100) NOT NULL REFERENCES public.journal_entries(id) ON DELETE CASCADE,
  line_number INT NOT NULL,
  account_code VARCHAR(50),
  account_name VARCHAR(255) NOT NULL,
  description TEXT,
  debit NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (debit >= 0),
  credit NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (credit >= 0),
  institute_id INTEGER REFERENCES public.institutes(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT chk_debit_credit_exclusive CHECK (
    (debit > 0 AND credit = 0) OR (credit > 0 AND debit = 0)
  )
);

-- 3. Create public.journal_entry_attachments table
CREATE TABLE IF NOT EXISTS public.journal_entry_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_entry_id VARCHAR(100) NOT NULL REFERENCES public.journal_entries(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL,
  file_type VARCHAR(100),
  file_size BIGINT,
  uploaded_by VARCHAR(100),
  institute_id INTEGER REFERENCES public.institutes(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create sequence for concurrency-safe sequential voucher numbers
CREATE SEQUENCE IF NOT EXISTS journal_entry_number_seq START WITH 100;

-- 5. Function to generate sequential journal entry voucher number
CREATE OR REPLACE FUNCTION public.generate_journal_entry_number(p_entry_date DATE DEFAULT CURRENT_DATE)
RETURNS TEXT AS $$
DECLARE
  v_year INT;
  v_next_year INT;
  v_fy_string TEXT;
  v_seq BIGINT;
BEGIN
  v_year := EXTRACT(YEAR FROM p_entry_date);
  IF EXTRACT(MONTH FROM p_entry_date) >= 4 THEN
    v_next_year := (v_year + 1) % 100;
    v_fy_string := (v_year)::TEXT || '-' || lpad(v_next_year::TEXT, 2, '0');
  ELSE
    v_next_year := v_year % 100;
    v_fy_string := (v_year - 1)::TEXT || '-' || lpad(v_next_year::TEXT, 2, '0');
  END IF;

  v_seq := nextval('journal_entry_number_seq');
  RETURN 'JE/' || v_fy_string || '/' || lpad(v_seq::TEXT, 5, '0');
END;
$$ LANGUAGE plpgsql;

-- 6. Atomic PL/pgSQL RPC Function to save journal entry + lines + attachment in a single transaction
CREATE OR REPLACE FUNCTION public.create_journal_entry_with_lines(
  p_id VARCHAR,
  p_date VARCHAR,
  p_entry_date DATE,
  p_reference VARCHAR,
  p_description TEXT,
  p_currency VARCHAR,
  p_debit NUMERIC,
  p_credit NUMERIC,
  p_status VARCHAR,
  p_notes TEXT,
  p_institute_id INTEGER,
  p_created_by VARCHAR,
  p_lines JSONB,
  p_attachment JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_line JSONB;
  v_line_number INT := 1;
  v_line_account_code VARCHAR(50);
  v_line_account_name VARCHAR(255);
  v_line_description TEXT;
  v_line_debit NUMERIC;
  v_line_credit NUMERIC;
  v_total_debit_paise BIGINT := 0;
  v_total_credit_paise BIGINT := 0;
  v_line_debit_paise BIGINT;
  v_line_credit_paise BIGINT;
  v_line_count INT := 0;
BEGIN
  -- 1. Input validations
  IF p_id IS NULL OR TRIM(p_id) = '' THEN
    RAISE EXCEPTION 'Journal entry ID is required.';
  END IF;
  IF p_description IS NULL OR TRIM(p_description) = '' THEN
    RAISE EXCEPTION 'Description is required.';
  END IF;
  IF p_entry_date IS NULL THEN
    RAISE EXCEPTION 'Entry date is required.';
  END IF;
  IF p_lines IS NULL OR jsonb_array_length(p_lines) < 2 THEN
    RAISE EXCEPTION 'A journal entry must contain at least 2 line items.';
  END IF;

  -- 2. Inspect each line item and validate accounting invariants
  FOR v_line IN SELECT * FROM jsonb_array_elements(p_lines)
  LOOP
    v_line_count := v_line_count + 1;
    v_line_account_name := TRIM(COALESCE(v_line->>'account', v_line->>'account_name', ''));
    v_line_account_code := TRIM(COALESCE(v_line->>'account_code', ''));
    v_line_description := TRIM(COALESCE(v_line->>'description', ''));
    
    v_line_debit := ROUND(COALESCE((v_line->>'debit')::NUMERIC, 0), 2);
    v_line_credit := ROUND(COALESCE((v_line->>'credit')::NUMERIC, 0), 2);

    IF v_line_account_name = '' THEN
      RAISE EXCEPTION 'Line %: Account selection is required.', v_line_count;
    END IF;

    IF v_line_debit < 0 OR v_line_credit < 0 THEN
      RAISE EXCEPTION 'Line %: Debit and Credit amounts cannot be negative.', v_line_count;
    END IF;

    IF v_line_debit > 0 AND v_line_credit > 0 THEN
      RAISE EXCEPTION 'Line %: A single line item cannot have both Debit and Credit amounts.', v_line_count;
    END IF;

    IF v_line_debit = 0 AND v_line_credit = 0 THEN
      RAISE EXCEPTION 'Line %: Enter a Debit or Credit amount.', v_line_count;
    END IF;

    -- Integer paise math to avoid floating point precision issues
    v_line_debit_paise := ROUND(v_line_debit * 100);
    v_line_credit_paise := ROUND(v_line_credit * 100);

    v_total_debit_paise := v_total_debit_paise + v_line_debit_paise;
    v_total_credit_paise := v_total_credit_paise + v_line_credit_paise;
  END LOOP;

  -- 3. Validate total balance equality
  IF v_total_debit_paise <= 0 OR v_total_credit_paise <= 0 THEN
    RAISE EXCEPTION 'Journal entry totals must be greater than zero.';
  END IF;

  IF v_total_debit_paise <> v_total_credit_paise THEN
    RAISE EXCEPTION 'Total Debit (₹%) and Total Credit (₹%) must be equal.', 
      TO_CHAR(v_total_debit_paise::NUMERIC / 100, 'FM999999990.00'),
      TO_CHAR(v_total_credit_paise::NUMERIC / 100, 'FM999999990.00');
  END IF;

  -- 4. Atomic Insertion: Header
  INSERT INTO public.journal_entries (
    id, entry_number, date, entry_date, reference, description, currency, debit, credit, status, notes, institute_id, created_by, created_at, updated_at
  ) VALUES (
    p_id, p_id, p_date, p_entry_date, COALESCE(p_reference, '—'), p_description, COALESCE(p_currency, 'INR'),
    (v_total_debit_paise::NUMERIC / 100), (v_total_credit_paise::NUMERIC / 100),
    'Balanced', p_notes, p_institute_id, p_created_by, NOW(), NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    date = EXCLUDED.date,
    entry_date = EXCLUDED.entry_date,
    reference = EXCLUDED.reference,
    description = EXCLUDED.description,
    debit = EXCLUDED.debit,
    credit = EXCLUDED.credit,
    status = EXCLUDED.status,
    notes = EXCLUDED.notes,
    updated_at = NOW();

  -- Delete existing lines if replacing/updating
  DELETE FROM public.journal_entry_lines WHERE journal_entry_id = p_id;

  -- 5. Atomic Insertion: Lines
  FOR v_line IN SELECT * FROM jsonb_array_elements(p_lines)
  LOOP
    v_line_account_name := TRIM(COALESCE(v_line->>'account', v_line->>'account_name', ''));
    v_line_account_code := TRIM(COALESCE(v_line->>'account_code', ''));
    v_line_description := TRIM(COALESCE(v_line->>'description', ''));
    v_line_debit := ROUND(COALESCE((v_line->>'debit')::NUMERIC, 0), 2);
    v_line_credit := ROUND(COALESCE((v_line->>'credit')::NUMERIC, 0), 2);

    INSERT INTO public.journal_entry_lines (
      journal_entry_id, line_number, account_code, account_name, description, debit, credit, institute_id, created_at
    ) VALUES (
      p_id, v_line_number, v_line_account_code, v_line_account_name, v_line_description, v_line_debit, v_line_credit, p_institute_id, NOW()
    );

    v_line_number := v_line_number + 1;
  END LOOP;

  -- 6. Atomic Insertion: Attachment metadata if provided
  IF p_attachment IS NOT NULL AND p_attachment->>'file_name' IS NOT NULL AND TRIM(p_attachment->>'file_name') <> '' THEN
    DELETE FROM public.journal_entry_attachments WHERE journal_entry_id = p_id;
    INSERT INTO public.journal_entry_attachments (
      journal_entry_id, file_name, file_path, file_type, file_size, uploaded_by, institute_id, created_at
    ) VALUES (
      p_id,
      p_attachment->>'file_name',
      p_attachment->>'file_path',
      COALESCE(p_attachment->>'file_type', 'application/pdf'),
      COALESCE((p_attachment->>'file_size')::BIGINT, 0),
      p_created_by,
      p_institute_id,
      NOW()
    );
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'id', p_id,
    'message', 'Journal entry created successfully.'
  );
END;
$$;

-- 7. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_journal_entries_institute_id ON public.journal_entries(institute_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_entry_date ON public.journal_entries(entry_date);
CREATE INDEX IF NOT EXISTS idx_journal_entries_created_at ON public.journal_entries(created_at);
CREATE INDEX IF NOT EXISTS idx_journal_lines_je_id ON public.journal_entry_lines(journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_journal_lines_institute_id ON public.journal_entry_lines(institute_id);
CREATE INDEX IF NOT EXISTS idx_journal_att_je_id ON public.journal_entry_attachments(journal_entry_id);

-- 8. Enable Row Level Security (RLS)
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entry_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entry_attachments ENABLE ROW LEVEL SECURITY;

-- 9. RLS Policies
DROP POLICY IF EXISTS journal_entries_select_policy ON public.journal_entries;
CREATE POLICY journal_entries_select_policy ON public.journal_entries FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS journal_entries_insert_policy ON public.journal_entries;
CREATE POLICY journal_entries_insert_policy ON public.journal_entries FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS journal_entries_update_policy ON public.journal_entries;
CREATE POLICY journal_entries_update_policy ON public.journal_entries FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS journal_entries_delete_policy ON public.journal_entries;
CREATE POLICY journal_entries_delete_policy ON public.journal_entries FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS journal_lines_select_policy ON public.journal_entry_lines;
CREATE POLICY journal_lines_select_policy ON public.journal_entry_lines FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS journal_lines_insert_policy ON public.journal_entry_lines;
CREATE POLICY journal_lines_insert_policy ON public.journal_entry_lines FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS journal_lines_update_policy ON public.journal_entry_lines;
CREATE POLICY journal_lines_update_policy ON public.journal_entry_lines FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS journal_lines_delete_policy ON public.journal_entry_lines;
CREATE POLICY journal_lines_delete_policy ON public.journal_entry_lines FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS journal_att_select_policy ON public.journal_entry_attachments;
CREATE POLICY journal_att_select_policy ON public.journal_entry_attachments FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS journal_att_insert_policy ON public.journal_entry_attachments;
CREATE POLICY journal_att_insert_policy ON public.journal_entry_attachments FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS journal_att_delete_policy ON public.journal_entry_attachments;
CREATE POLICY journal_att_delete_policy ON public.journal_entry_attachments FOR DELETE TO authenticated USING (true);

-- 10. Grant Grants & Sequence Usage
GRANT ALL ON TABLE public.journal_entries TO authenticated, service_role, anon;
GRANT ALL ON TABLE public.journal_entry_lines TO authenticated, service_role, anon;
GRANT ALL ON TABLE public.journal_entry_attachments TO authenticated, service_role, anon;
GRANT USAGE, SELECT ON SEQUENCE journal_entry_number_seq TO authenticated, service_role, anon;
