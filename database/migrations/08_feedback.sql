-- =============================================================================
-- Migration : 08_feedback.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates student feedback and feedback replies.
--
-- Dependencies:
--   02_enums.sql
--   05a_users.sql
--   06b_students.sql
--   06c_batches.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TABLE: student_feedback
-- ============================================================================

CREATE TABLE public.student_feedback (

    --------------------------------------------------------------------------
    -- Identity
    --------------------------------------------------------------------------

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    --------------------------------------------------------------------------
    -- Relationships
    --------------------------------------------------------------------------

    student_id UUID NOT NULL,

    trainer_user_id UUID NOT NULL,

    batch_id UUID NOT NULL,

    --------------------------------------------------------------------------
    -- Feedback
    --------------------------------------------------------------------------

    feedback_type feedback_type NOT NULL,

    rating SMALLINT,

    subject VARCHAR(200),

    message TEXT NOT NULL,

    --------------------------------------------------------------------------
    -- Audit
    --------------------------------------------------------------------------

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    --------------------------------------------------------------------------
    -- Constraints
    --------------------------------------------------------------------------

    CONSTRAINT chk_feedback_rating
        CHECK (
            rating IS NULL
            OR rating BETWEEN 1 AND 5
        ),

    --------------------------------------------------------------------------
    -- Foreign Keys
    --------------------------------------------------------------------------

    CONSTRAINT fk_feedback_student
        FOREIGN KEY (student_id)
        REFERENCES public.students(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_feedback_trainer
        FOREIGN KEY (trainer_user_id)
        REFERENCES public.users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_feedback_batch
        FOREIGN KEY (batch_id)
        REFERENCES public.batches(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

);

COMMENT ON TABLE public.student_feedback IS
'Feedback submitted by students about their learning experience within a batch.';

-- ============================================================================
-- TABLE: feedback_replies
-- ============================================================================

CREATE TABLE public.feedback_replies (

    --------------------------------------------------------------------------
    -- Identity
    --------------------------------------------------------------------------

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    --------------------------------------------------------------------------
    -- Relationships
    --------------------------------------------------------------------------

    feedback_id UUID NOT NULL,

    replied_by_user_id UUID NOT NULL,

    --------------------------------------------------------------------------
    -- Reply
    --------------------------------------------------------------------------

    message TEXT NOT NULL,

    --------------------------------------------------------------------------
    -- Audit
    --------------------------------------------------------------------------

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    --------------------------------------------------------------------------
    -- Foreign Keys
    --------------------------------------------------------------------------

    CONSTRAINT fk_feedback_replies_feedback
        FOREIGN KEY (feedback_id)
        REFERENCES public.student_feedback(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_feedback_replies_user
        FOREIGN KEY (replied_by_user_id)
        REFERENCES public.users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

);

COMMENT ON TABLE public.feedback_replies IS
'Replies to student feedback by trainers or administrators.';

COMMIT;