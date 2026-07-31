-- =============================================================================
-- Migration : 06b_students.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Stores academic enrollment information for students.
--
-- Dependencies:
--   01_extensions.sql
--   02_enums.sql
--   05c_student_profiles.sql
--   06a_courses.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TABLE: students
-- ============================================================================
--
-- Represents a student's academic enrollment.
--
-- Personal information belongs in student_profiles.
--
-- ============================================================================

CREATE TABLE public.students (

    --------------------------------------------------------------------------
    -- Identity
    --------------------------------------------------------------------------

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_profile_id UUID NOT NULL,

    course_id UUID NOT NULL,

    -- Foreign key added in 10_relationships.sql
    current_batch_id UUID,

    --------------------------------------------------------------------------
    -- Academic Information
    --------------------------------------------------------------------------

    admission_number VARCHAR(50) NOT NULL,

    roll_number VARCHAR(50),

    status student_status NOT NULL DEFAULT 'active',

    enrollment_date DATE NOT NULL,

    graduation_date DATE,

    --------------------------------------------------------------------------
    -- Audit
    --------------------------------------------------------------------------

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    --------------------------------------------------------------------------
    -- Validation
    --------------------------------------------------------------------------

    CONSTRAINT chk_students_enrollment_date
        CHECK (
            enrollment_date <= CURRENT_DATE
        ),

    CONSTRAINT chk_students_graduation_date
        CHECK (
            graduation_date IS NULL
            OR graduation_date >= enrollment_date
        ),

    --------------------------------------------------------------------------
    -- Foreign Keys
    --------------------------------------------------------------------------

    CONSTRAINT fk_students_student_profile
        FOREIGN KEY (student_profile_id)
        REFERENCES public.student_profiles(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_students_course
        FOREIGN KEY (course_id)
        REFERENCES public.courses(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

);

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE public.students IS
'Stores academic enrollment records for students. Personal information is maintained separately in student_profiles.';

COMMENT ON COLUMN public.students.id IS
'Primary key for the academic student record.';

COMMENT ON COLUMN public.students.student_profile_id IS
'References the associated student profile.';

COMMENT ON COLUMN public.students.course_id IS
'Course in which the student is enrolled.';

COMMENT ON COLUMN public.students.current_batch_id IS
'Current batch assignment. Foreign key is added later after batches are created.';

COMMENT ON COLUMN public.students.admission_number IS
'Permanent institution-issued admission identifier.';

COMMENT ON COLUMN public.students.roll_number IS
'Roll number assigned for academic purposes.';

COMMENT ON COLUMN public.students.status IS
'Current academic status of the student.';

COMMENT ON COLUMN public.students.enrollment_date IS
'Date the student enrolled in the course.';

COMMENT ON COLUMN public.students.graduation_date IS
'Date the student completed or graduated from the course.';

COMMENT ON COLUMN public.students.created_at IS
'Timestamp when the record was created.';

COMMENT ON COLUMN public.students.updated_at IS
'Timestamp when the record was last updated.';

COMMENT ON COLUMN public.students.deleted_at IS
'Soft delete timestamp.';

COMMIT;