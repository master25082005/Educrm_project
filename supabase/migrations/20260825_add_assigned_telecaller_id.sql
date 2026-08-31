-- 20260825_add_assigned_telecaller_id.sql
-- Add assigned_telecaller_id column to leads table referencing public.users(id)
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS assigned_telecaller_id VARCHAR(100) REFERENCES public.users(id) ON DELETE SET NULL;

-- Create exec_sql helper for verification if not exists
CREATE OR REPLACE FUNCTION public.exec_sql(query text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  EXECUTE query;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.exec_sql(text) FROM public;
GRANT EXECUTE ON FUNCTION public.exec_sql(text) TO service_role;
GRANT EXECUTE ON FUNCTION public.exec_sql(text) TO postgres;
