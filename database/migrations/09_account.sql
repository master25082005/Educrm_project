-- =============================================================================
-- Migration : 09_account.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates account export and account deletion request tables.
--
-- Dependencies:
--   02_enums.sql
--   05a_users.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TABLE: account_export_requests
-- ============================================================================

CREATE TABLE public.account_export_requests (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL,

    status export_request_status NOT NULL DEFAULT 'pending',

    export_options JSONB,

    file_path TEXT,

    requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    started_at TIMESTAMPTZ,

    completed_at TIMESTAMPTZ,

    expires_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_export_timeline
        CHECK (
            started_at IS NULL OR started_at >= requested_at
        ),

    CONSTRAINT chk_export_completed
        CHECK (
            completed_at IS NULL
            OR started_at IS NULL
            OR completed_at >= started_at
        ),

    CONSTRAINT chk_export_expiry
        CHECK (
            expires_at IS NULL
            OR completed_at IS NULL
            OR expires_at > completed_at
        ),

    CONSTRAINT fk_export_request_user
        FOREIGN KEY (user_id)
        REFERENCES public.users(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

);

COMMENT ON TABLE public.account_export_requests IS
'Tracks user requests to export account data. Export files are stored in Supabase Storage.';

COMMENT ON COLUMN public.account_export_requests.export_options IS
'JSONB options describing the requested export scope.';

COMMENT ON COLUMN public.account_export_requests.file_path IS
'Storage path of the generated export archive.';


-- ============================================================================
-- TABLE: account_deletion_requests
-- ============================================================================

CREATE TABLE public.account_deletion_requests (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL,

    status deletion_request_status NOT NULL DEFAULT 'pending',

    reason TEXT,

    requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    scheduled_for TIMESTAMPTZ,

    cancelled_at TIMESTAMPTZ,

    completed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_deletion_schedule
        CHECK (
            scheduled_for IS NULL
            OR scheduled_for >= requested_at
        ),

    CONSTRAINT chk_deletion_cancelled
        CHECK (
            cancelled_at IS NULL
            OR cancelled_at >= requested_at
        ),

    CONSTRAINT chk_deletion_completed
        CHECK (
            completed_at IS NULL
            OR completed_at >= requested_at
        ),

    CONSTRAINT fk_deletion_request_user
        FOREIGN KEY (user_id)
        REFERENCES public.users(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

);

COMMENT ON TABLE public.account_deletion_requests IS
'Tracks user requests for account deletion, including grace period and cancellation workflow.';

COMMIT;