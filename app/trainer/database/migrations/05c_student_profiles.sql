-- =============================================================================
-- Migration : 05c_student_profiles.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Stores student-specific personal profile information.
--
-- Dependencies:
--   01_extensions.sql
--   02_enums.sql
--   03_roles.sql
--   04_organization.sql
--   05a_users.sql
-- =============================================================================


-- ============================================================================
-- TABLE: student_profiles
-- ============================================================================
--
-- Stores personal information specific to Student users.
--
-- Academic information is stored separately in the students table.
--
-- Relationship:
--
-- auth.users
--      │
--      ▼
-- users
--      │
--      ▼
-- student_profiles
--      │
--      ▼
-- students
--
-- ============================================================================

CREATE TABLE public.student_profiles (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL,

    roll_number VARCHAR(50),

    guardian_name VARCHAR(150),

    guardian_phone VARCHAR(20),

    admission_date DATE,

    gender gender,

    date_of_birth DATE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    --------------------------------------------------------------------------
    -- Constraints
    --------------------------------------------------------------------------

    CONSTRAINT uq_student_profiles_user
        UNIQUE (user_id),

    CONSTRAINT chk_student_profiles_dob
        CHECK (
            date_of_birth IS NULL
            OR date_of_birth <= CURRENT_DATE
        ),

    CONSTRAINT chk_student_profiles_admission_date
        CHECK (
            admission_date IS NULL
            OR admission_date <= CURRENT_DATE
        ),

    --------------------------------------------------------------------------
    -- Foreign Keys
    --------------------------------------------------------------------------

    CONSTRAINT fk_student_profiles_user
        FOREIGN KEY (user_id)
        REFERENCES public.users(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

);

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE public.student_profiles IS
'Stores personal profile information specific to student users. Academic enrollment data is stored in the students table.';

COMMENT ON COLUMN public.student_profiles.id IS
'Primary key for the student profile.';

COMMENT ON COLUMN public.student_profiles.user_id IS
'References the application user. One student profile exists per user.';

COMMENT ON COLUMN public.student_profiles.roll_number IS
'Institution-assigned roll number used for student identification.';

COMMENT ON COLUMN public.student_profiles.guardian_name IS
'Name of the student''s parent or guardian.';

COMMENT ON COLUMN public.student_profiles.guardian_phone IS
'Primary contact number of the parent or guardian.';

COMMENT ON COLUMN public.student_profiles.admission_date IS
'Date the student was admitted to the institution.';

COMMENT ON COLUMN public.student_profiles.gender IS
'Student gender.';

COMMENT ON COLUMN public.student_profiles.date_of_birth IS
'Student date of birth.';

COMMENT ON COLUMN public.student_profiles.created_at IS
'Record creation timestamp.';

COMMENT ON COLUMN public.student_profiles.updated_at IS
'Timestamp of the most recent modification.';

COMMENT ON COLUMN public.student_profiles.deleted_at IS
'Soft delete timestamp.';