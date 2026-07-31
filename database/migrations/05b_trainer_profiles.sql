-- =============================================================================
-- Migration : 05b_trainer_profiles.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Stores trainer-specific profile information.
--
-- Dependencies:
--   01_extensions.sql
--   02_enums.sql
--   03_roles.sql
--   04_organization.sql
--   05a_users.sql
-- =============================================================================


-- ============================================================================
-- TABLE: trainer_profiles
-- ============================================================================
--
-- Stores information specific to Trainer users.
--
-- One trainer profile exists for one application user.
--
-- ============================================================================

CREATE TABLE public.trainer_profiles (

    user_id UUID PRIMARY KEY,

    employee_id VARCHAR(50) NOT NULL,

    designation VARCHAR(150),

    qualification VARCHAR(255),

    specialization VARCHAR(255),

    career_start_date DATE,

    gender gender,

    date_of_birth DATE,

    bio TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    --------------------------------------------------------------------------
    -- Foreign Key
    --------------------------------------------------------------------------

    CONSTRAINT fk_trainer_profiles_user
        FOREIGN KEY (user_id)
        REFERENCES public.users(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

);



-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE public.trainer_profiles IS
'Stores trainer-specific information extending the common users table.';

COMMENT ON COLUMN public.trainer_profiles.user_id IS
'Primary key. References users.id in a one-to-one relationship.';

COMMENT ON COLUMN public.trainer_profiles.employee_id IS
'Institution-specific employee identifier for the trainer.';

COMMENT ON COLUMN public.trainer_profiles.designation IS
'Current job title or designation.';

COMMENT ON COLUMN public.trainer_profiles.qualification IS
'Highest qualification or certifications.';

COMMENT ON COLUMN public.trainer_profiles.specialization IS
'Primary teaching specialization or subject expertise.';

COMMENT ON COLUMN public.trainer_profiles.career_start_date IS
'Date when the trainer started their professional teaching career.';

COMMENT ON COLUMN public.trainer_profiles.gender IS
'Trainer gender.';

COMMENT ON COLUMN public.trainer_profiles.date_of_birth IS
'Trainer date of birth.';

COMMENT ON COLUMN public.trainer_profiles.bio IS
'Professional biography displayed within the application.';

COMMENT ON COLUMN public.trainer_profiles.created_at IS
'Record creation timestamp.';

COMMENT ON COLUMN public.trainer_profiles.updated_at IS
'Record last modification timestamp.';

COMMENT ON COLUMN public.trainer_profiles.deleted_at IS
'Soft delete timestamp.';