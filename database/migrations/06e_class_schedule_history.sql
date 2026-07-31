-- =============================================================================
-- Migration : 06e_class_schedule_history.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Stores the history of schedule changes for classes.
--
-- Dependencies:
--   05a_users.sql
--   06d_classes.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TABLE: class_schedule_history
-- ============================================================================

CREATE TABLE public.class_schedule_history (

    --------------------------------------------------------------------------
    -- Identity
    --------------------------------------------------------------------------

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    class_id UUID NOT NULL,

    changed_by_user_id UUID NOT NULL,

    --------------------------------------------------------------------------
    -- Previous Schedule
    --------------------------------------------------------------------------

    previous_starts_at TIMESTAMPTZ NOT NULL,

    previous_ends_at TIMESTAMPTZ NOT NULL,

    --------------------------------------------------------------------------
    -- New Schedule
    --------------------------------------------------------------------------

    new_starts_at TIMESTAMPTZ NOT NULL,

    new_ends_at TIMESTAMPTZ NOT NULL,

    --------------------------------------------------------------------------
    -- Audit
    --------------------------------------------------------------------------

    change_reason TEXT,

    changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    --------------------------------------------------------------------------
    -- Constraints
    --------------------------------------------------------------------------

    CONSTRAINT chk_schedule_previous
        CHECK (previous_ends_at > previous_starts_at),

    CONSTRAINT chk_schedule_new
        CHECK (new_ends_at > new_starts_at),

    CONSTRAINT chk_schedule_changed
        CHECK (
            previous_starts_at <> new_starts_at
            OR previous_ends_at <> new_ends_at
        ),

    --------------------------------------------------------------------------
    -- Foreign Keys
    --------------------------------------------------------------------------

    CONSTRAINT fk_schedule_history_class
        FOREIGN KEY (class_id)
        REFERENCES public.classes(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_schedule_history_changed_by
        FOREIGN KEY (changed_by_user_id)
        REFERENCES public.users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

);

COMMENT ON TABLE public.class_schedule_history IS
'Immutable audit log of class schedule changes.';

COMMENT ON COLUMN public.class_schedule_history.class_id IS
'Class whose schedule changed.';

COMMENT ON COLUMN public.class_schedule_history.changed_by_user_id IS
'User who performed the schedule change.';

COMMENT ON COLUMN public.class_schedule_history.previous_starts_at IS
'Previous class start timestamp.';

COMMENT ON COLUMN public.class_schedule_history.previous_ends_at IS
'Previous class end timestamp.';

COMMENT ON COLUMN public.class_schedule_history.new_starts_at IS
'New class start timestamp.';

COMMENT ON COLUMN public.class_schedule_history.new_ends_at IS
'New class end timestamp.';

COMMENT ON COLUMN public.class_schedule_history.change_reason IS
'Reason provided for the schedule change.';

COMMENT ON COLUMN public.class_schedule_history.changed_at IS
'Timestamp when the schedule was changed.';

COMMIT;