-- =============================================================================
-- Migration : 06h_assessments.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates assessments and assessment submissions.
--
-- Dependencies:
--   06d_classes.sql
--   06b_students.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TABLE: assessments
-- ============================================================================

CREATE TABLE public.assessments (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    class_id UUID NOT NULL,

    title VARCHAR(200) NOT NULL,

    assessment_type VARCHAR(50),

    description TEXT,

    status assessment_status NOT NULL DEFAULT 'draft',

    total_marks NUMERIC(6,2) NOT NULL,

    passing_marks NUMERIC(6,2),

    scheduled_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    CONSTRAINT chk_assessment_marks
        CHECK (
            total_marks >= 0
        ),

    CONSTRAINT chk_assessment_passing
        CHECK (
            passing_marks IS NULL
            OR (
                passing_marks >= 0
                AND passing_marks <= total_marks
            )
        ),

    CONSTRAINT fk_assessments_class
        FOREIGN KEY (class_id)
        REFERENCES public.classes(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

);

COMMENT ON TABLE public.assessments IS
'Assessments conducted for a class.';


-- ============================================================================
-- TABLE: assessment_submissions
-- ============================================================================

CREATE TABLE public.assessment_submissions (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    assessment_id UUID NOT NULL,

    student_id UUID NOT NULL,

    submitted_at TIMESTAMPTZ,

    marks_obtained NUMERIC(6,2),

    feedback TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_assessment_submission_marks
        CHECK (
            marks_obtained IS NULL
            OR marks_obtained >= 0
        ),

    CONSTRAINT fk_assessment_submission_assessment
        FOREIGN KEY (assessment_id)
        REFERENCES public.assessments(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_assessment_submission_student
        FOREIGN KEY (student_id)
        REFERENCES public.students(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

);

COMMENT ON TABLE public.assessment_submissions IS
'Student submissions and marks for assessments.';

COMMIT;