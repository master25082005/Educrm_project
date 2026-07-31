-- =============================================================================
-- Migration : 14d_account_rls.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Enables Row Level Security (RLS) for feedback and account-related tables.
--
-- Dependencies:
--   12c_rls_helper_functions.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- ENABLE RLS
-- ============================================================================

ALTER TABLE public.student_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_export_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_deletion_requests ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- STUDENT FEEDBACK
-- ============================================================================

CREATE POLICY student_feedback_trainer_read
ON public.student_feedback
FOR SELECT
USING (
    trainer_user_id = auth.uid()
);

-- ============================================================================
-- FEEDBACK REPLIES
-- ============================================================================

CREATE POLICY feedback_replies_read
ON public.feedback_replies
FOR SELECT
USING (
    EXISTS (
        SELECT 1
        FROM public.student_feedback sf
        WHERE sf.id = feedback_replies.feedback_id
          AND sf.trainer_user_id = auth.uid()
    )
);

CREATE POLICY feedback_replies_insert
ON public.feedback_replies
FOR INSERT
WITH CHECK (
    replied_by_user_id = auth.uid()
    AND EXISTS (
        SELECT 1
        FROM public.student_feedback sf
        WHERE sf.id = feedback_replies.feedback_id
          AND sf.trainer_user_id = auth.uid()
    )
);

CREATE POLICY feedback_replies_update
ON public.feedback_replies
FOR UPDATE
USING (
    replied_by_user_id = auth.uid()
)
WITH CHECK (
    replied_by_user_id = auth.uid()
);

-- ============================================================================
-- ACCOUNT EXPORT REQUESTS
-- ============================================================================

CREATE POLICY account_export_requests_own
ON public.account_export_requests
FOR ALL
USING (
    user_id = auth.uid()
)
WITH CHECK (
    user_id = auth.uid()
);

-- ============================================================================
-- ACCOUNT DELETION REQUESTS
-- ============================================================================

CREATE POLICY account_deletion_requests_own
ON public.account_deletion_requests
FOR ALL
USING (
    user_id = auth.uid()
)
WITH CHECK (
    user_id = auth.uid()
);

COMMIT;