-- =============================================================================
-- Migration : 06c_batches.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates batches and student batch enrollments.
--
-- Dependencies:
--   02_enums.sql
--   05a_users.sql
--   06a_courses.sql
--   06b_students.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TABLE: batches
-- ============================================================================

CREATE TABLE public.batches (

    --------------------------------------------------------------------------
    -- Identity
    --------------------------------------------------------------------------

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    --------------------------------------------------------------------------
    -- Relationships
    --------------------------------------------------------------------------

    course_id UUID NOT NULL,

    trainer_user_id UUID NOT NULL,

    --------------------------------------------------------------------------
    -- Batch Information
    --------------------------------------------------------------------------

    name VARCHAR(150) NOT NULL,

    code VARCHAR(50) NOT NULL,

    description TEXT,

    mode batch_mode NOT NULL,

    status batch_status NOT NULL DEFAULT 'planned',

    start_date DATE NOT NULL,

    end_date DATE,

    max_students INTEGER,

    --------------------------------------------------------------------------
    -- Audit
    --------------------------------------------------------------------------

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    --------------------------------------------------------------------------
    -- Constraints
    --------------------------------------------------------------------------

    CONSTRAINT chk_batches_dates
        CHECK (
            end_date IS NULL
            OR end_date >= start_date
        ),

    CONSTRAINT chk_batches_max_students
        CHECK (
            max_students IS NULL
            OR max_students > 0
        ),

    --------------------------------------------------------------------------
    -- Foreign Keys
    --------------------------------------------------------------------------

    CONSTRAINT fk_batches_course
        FOREIGN KEY (course_id)
        REFERENCES public.courses(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_batches_trainer
        FOREIGN KEY (trainer_user_id)
        REFERENCES public.users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

);

COMMENT ON TABLE public.batches IS
'Represents a scheduled delivery of a course led by a trainer.';

COMMENT ON COLUMN public.batches.course_id IS
'Course delivered by this batch.';

COMMENT ON COLUMN public.batches.trainer_user_id IS
'Trainer responsible for the batch.';

COMMENT ON COLUMN public.batches.code IS
'Business identifier for the batch.';

COMMENT ON COLUMN public.batches.mode IS
'Delivery mode of the batch.';

COMMENT ON COLUMN public.batches.status IS
'Current lifecycle status of the batch.';

COMMENT ON COLUMN public.batches.max_students IS
'Maximum number of students allowed in the batch.';

COMMENT ON COLUMN public.batches.deleted_at IS
'Soft delete timestamp.';

-- ============================================================================
-- TABLE: batch_students
-- ============================================================================

CREATE TABLE public.batch_students (

    --------------------------------------------------------------------------
    -- Identity
    --------------------------------------------------------------------------

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    --------------------------------------------------------------------------
    -- Relationships
    --------------------------------------------------------------------------

    batch_id UUID NOT NULL,

    student_id UUID NOT NULL,

    --------------------------------------------------------------------------
    -- Enrollment
    --------------------------------------------------------------------------

    enrolled_at DATE NOT NULL DEFAULT CURRENT_DATE,

    completed_at DATE,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    remarks TEXT,

    --------------------------------------------------------------------------
    -- Audit
    --------------------------------------------------------------------------

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    --------------------------------------------------------------------------
    -- Constraints
    --------------------------------------------------------------------------

    CONSTRAINT chk_batch_students_completion
        CHECK (
            completed_at IS NULL
            OR completed_at >= enrolled_at
        ),

    --------------------------------------------------------------------------
    -- Foreign Keys
    --------------------------------------------------------------------------

    CONSTRAINT fk_batch_students_batch
        FOREIGN KEY (batch_id)
        REFERENCES public.batches(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_batch_students_student
        FOREIGN KEY (student_id)
        REFERENCES public.students(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

);

COMMENT ON TABLE public.batch_students IS
'Stores batch enrollment history for students.';

COMMENT ON COLUMN public.batch_students.batch_id IS
'Batch in which the student is enrolled.';

COMMENT ON COLUMN public.batch_students.student_id IS
'Academic student record.';

COMMENT ON COLUMN public.batch_students.enrolled_at IS
'Date the student joined the batch.';

COMMENT ON COLUMN public.batch_students.completed_at IS
'Date the student completed or left the batch.';

COMMENT ON COLUMN public.batch_students.is_active IS
'Indicates whether the enrollment is currently active.';

COMMENT ON COLUMN public.batch_students.remarks IS
'Optional enrollment remarks.';

COMMIT;