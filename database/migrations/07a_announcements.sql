-- =============================================================================
-- Migration : 07a_announcements.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates announcements and announcement audiences.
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
-- TABLE: announcements
-- ============================================================================

CREATE TABLE public.announcements (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    institution_id UUID NOT NULL,

    created_by_user_id UUID NOT NULL,

    title VARCHAR(255) NOT NULL,

    content TEXT NOT NULL,

    announcement_type announcement_type NOT NULL,

    status announcement_status NOT NULL DEFAULT 'draft',

    published_at TIMESTAMPTZ,

    expires_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    CONSTRAINT chk_announcement_dates
        CHECK (
            expires_at IS NULL
            OR published_at IS NULL
            OR expires_at > published_at
        ),

    CONSTRAINT fk_announcements_institution
        FOREIGN KEY (institution_id)
        REFERENCES public.institutions(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_announcements_created_by
        FOREIGN KEY (created_by_user_id)
        REFERENCES public.users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

);

COMMENT ON TABLE public.announcements IS
'Broadcast announcements created for one or more audiences.';

-- ============================================================================
-- TABLE: announcement_audience
-- ============================================================================

CREATE TABLE public.announcement_audience (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    announcement_id UUID NOT NULL,

    department_id UUID,

    course_id UUID,

    batch_id UUID,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_announcement_target
        CHECK (
            (
                CASE WHEN department_id IS NOT NULL THEN 1 ELSE 0 END +
                CASE WHEN course_id IS NOT NULL THEN 1 ELSE 0 END +
                CASE WHEN batch_id IS NOT NULL THEN 1 ELSE 0 END
            ) = 1
        ),

    CONSTRAINT fk_announcement_audience_announcement
        FOREIGN KEY (announcement_id)
        REFERENCES public.announcements(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_announcement_audience_department
        FOREIGN KEY (department_id)
        REFERENCES public.departments(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_announcement_audience_course
        FOREIGN KEY (course_id)
        REFERENCES public.courses(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_announcement_audience_batch
        FOREIGN KEY (batch_id)
        REFERENCES public.batches(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

);

COMMENT ON TABLE public.announcement_audience IS
'Defines which audience receives an announcement.';

COMMIT;