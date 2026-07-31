-- =============================================================================
-- Migration : 07b_notices.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates notices and notice audiences.
--
-- Dependencies:
--   02_enums.sql
--   04_organization.sql
--   05a_users.sql
--   06a_courses.sql
--   06c_batches.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TABLE: notices
-- ============================================================================

CREATE TABLE public.notices (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    institution_id UUID NOT NULL,

    created_by_user_id UUID NOT NULL,

    title VARCHAR(255) NOT NULL,

    content TEXT NOT NULL,

    status notice_status NOT NULL DEFAULT 'draft',

    published_at TIMESTAMPTZ,

    expires_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    CONSTRAINT chk_notice_dates
        CHECK (
            expires_at IS NULL
            OR published_at IS NULL
            OR expires_at > published_at
        ),

    CONSTRAINT fk_notices_institution
        FOREIGN KEY (institution_id)
        REFERENCES public.institutions(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_notices_created_by
        FOREIGN KEY (created_by_user_id)
        REFERENCES public.users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

);

COMMENT ON TABLE public.notices IS
'Official institutional notices published for one or more audiences.';

-- ============================================================================
-- TABLE: notice_audience
-- ============================================================================

CREATE TABLE public.notice_audience (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    notice_id UUID NOT NULL,

    department_id UUID,

    course_id UUID,

    batch_id UUID,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_notice_target
        CHECK (
            (
                CASE WHEN department_id IS NOT NULL THEN 1 ELSE 0 END +
                CASE WHEN course_id IS NOT NULL THEN 1 ELSE 0 END +
                CASE WHEN batch_id IS NOT NULL THEN 1 ELSE 0 END
            ) = 1
        ),

    CONSTRAINT fk_notice_audience_notice
        FOREIGN KEY (notice_id)
        REFERENCES public.notices(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_notice_audience_department
        FOREIGN KEY (department_id)
        REFERENCES public.departments(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_notice_audience_course
        FOREIGN KEY (course_id)
        REFERENCES public.courses(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_notice_audience_batch
        FOREIGN KEY (batch_id)
        REFERENCES public.batches(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

);

COMMENT ON TABLE public.notice_audience IS
'Defines the target audience for a notice.';

COMMIT;