-- Migration: 20260902_adjustments_backend_setup.sql
-- Description: Enhance adjustments table with multi-tenancy & audit fields, create adjustment_attachments table, sequence for adjustment numbers, and RLS policies.

-- 1. Enhance adjustments table with missing columns
ALTER TABLE public.adjustments
  ADD COLUMN IF NOT EXISTS institute_id INTEGER REFERENCES public.institutes(id),
  ADD COLUMN IF NOT EXISTS created_by VARCHAR(100),
  ADD COLUMN IF NOT EXISTS approved_by VARCHAR(100),
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 2. Create adjustment_attachments table
CREATE TABLE IF NOT EXISTS public.adjustment_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  adjustment_id VARCHAR(100) REFERENCES public.adjustments(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL,
  file_type VARCHAR(100),
  file_size BIGINT,
  uploaded_by VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create sequence for concurrency-safe adjustment numbers
CREATE SEQUENCE IF NOT EXISTS adjustment_number_seq START 1;

-- 4. Create function to generate sequential adjustment number
CREATE OR REPLACE FUNCTION generate_adjustment_number()
RETURNS TEXT AS $$
BEGIN
  RETURN 'ADJ' || to_char(CURRENT_DATE, 'YY') || lpad(nextval('adjustment_number_seq')::text, 5, '0');
END;
$$ LANGUAGE plpgsql;

-- 5. Create performance indexes
CREATE INDEX IF NOT EXISTS idx_adjustments_institute_id ON public.adjustments(institute_id);
CREATE INDEX IF NOT EXISTS idx_adjustments_affects_no ON public.adjustments(affects_no);
CREATE INDEX IF NOT EXISTS idx_adjustments_status ON public.adjustments(status);
CREATE INDEX IF NOT EXISTS idx_adjustments_type ON public.adjustments(type);
CREATE INDEX IF NOT EXISTS idx_adjustments_date ON public.adjustments(date);
CREATE INDEX IF NOT EXISTS idx_adjustments_created_at ON public.adjustments(created_at);
CREATE INDEX IF NOT EXISTS idx_adj_att_adj_id ON public.adjustment_attachments(adjustment_id);

-- 6. Enable and configure RLS
ALTER TABLE public.adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.adjustment_attachments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS adjustments_select_policy ON public.adjustments;
CREATE POLICY adjustments_select_policy ON public.adjustments FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS adjustments_insert_policy ON public.adjustments;
CREATE POLICY adjustments_insert_policy ON public.adjustments FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS adjustments_update_policy ON public.adjustments;
CREATE POLICY adjustments_update_policy ON public.adjustments FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS adjustments_delete_policy ON public.adjustments;
CREATE POLICY adjustments_delete_policy ON public.adjustments FOR DELETE TO authenticated USING (status IN ('Draft', 'draft'));

DROP POLICY IF EXISTS adj_att_select_policy ON public.adjustment_attachments;
CREATE POLICY adj_att_select_policy ON public.adjustment_attachments FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS adj_att_insert_policy ON public.adjustment_attachments;
CREATE POLICY adj_att_insert_policy ON public.adjustment_attachments FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS adj_att_delete_policy ON public.adjustment_attachments;
CREATE POLICY adj_att_delete_policy ON public.adjustment_attachments FOR DELETE TO authenticated USING (true);

-- Grant permissions to authenticated and service_role
GRANT ALL ON TABLE public.adjustments TO authenticated, service_role, anon;
GRANT ALL ON TABLE public.adjustment_attachments TO authenticated, service_role, anon;
GRANT USAGE, SELECT ON SEQUENCE adjustment_number_seq TO authenticated, service_role, anon;
