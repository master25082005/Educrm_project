-- =============================================================================
-- Migration : 06d_classes.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Stores scheduled teaching sessions for batches.
--
-- Dependencies:
--   02_enums.sql
--   06c_batches.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TABLE: classes
-- ============================================================================
--
-- Represents an individual teaching session within a batch.
--
-- Relationship:
--
-- batches (1)
--      │
--      ▼
-- classes (N)
--
-- ============================================================================

CREATE TABLE public.classes (

    --------------------------------------------------------------------------
    -- Identity
    --------------------------------------------------------------------------

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    batch_id UUID NOT NULL,

    --------------------------------------------------------------------------
    -- Class Information
    --------------------------------------------------------------------------

    sequence_number INTEGER NOT NULL,

    title VARCHAR(200) NOT NULL,

    description TEXT,

    mode class_mode NOT NULL,

    status class_status NOT NULL DEFAULT 'scheduled',

    starts_at TIMESTAMPTZ NOT NULL,

    ends_at TIMESTAMPTZ NOT NULL,

    meeting_url TEXT,

    recording_url TEXT,

    cancelled_at TIMESTAMPTZ,

    --------------------------------------------------------------------------
    -- Audit
    --------------------------------------------------------------------------

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    --------------------------------------------------------------------------
    -- Constraints
    --------------------------------------------------------------------------

    CONSTRAINT chk_classes_sequence
        CHECK (sequence_number > 0),

    CONSTRAINT chk_classes_schedule
        CHECK (ends_at > starts_at),

    CONSTRAINT chk_classes_cancelled
        CHECK (
            cancelled_at IS NULL
            OR cancelled_at >= created_at
        ),

    --------------------------------------------------------------------------
    -- Foreign Keys
    --------------------------------------------------------------------------

    CONSTRAINT fk_classes_batch
        FOREIGN KEY (batch_id)
        REFERENCES public.batches(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

);

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE public.classes IS
'Represents an individual teaching session within a batch.';

COMMENT ON COLUMN public.classes.id IS
'Primary key for the class session.';

COMMENT ON COLUMN public.classes.batch_id IS
'Batch to which this class belongs.';

COMMENT ON COLUMN public.classes.sequence_number IS
'Sequential session number within the batch.';

COMMENT ON COLUMN public.classes.title IS
'Title of the class session.';

COMMENT ON COLUMN public.classes.description IS
'Detailed description or agenda for the class.';

COMMENT ON COLUMN public.classes.mode IS
'Delivery mode of the class.';

COMMENT ON COLUMN public.classes.status IS
'Current lifecycle status of the class.';

COMMENT ON COLUMN public.classes.starts_at IS
'Scheduled start date and time of the class.';

COMMENT ON COLUMN public.classes.ends_at IS
'Scheduled end date and time of the class.';

COMMENT ON COLUMN public.classes.meeting_url IS
'Online meeting URL, if applicable.';

COMMENT ON COLUMN public.classes.recording_url IS
'Recording URL for the completed class, if available.';

COMMENT ON COLUMN public.classes.cancelled_at IS
'Timestamp when the class was cancelled.';

COMMENT ON COLUMN public.classes.created_at IS
'Timestamp when the record was created.';

COMMENT ON COLUMN public.classes.updated_at IS
'Timestamp when the record was last updated.';

COMMENT ON COLUMN public.classes.deleted_at IS
'Soft delete timestamp.';

COMMIT;
