-- =============================================================================
-- Migration : 06g_assignments.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates assignments, assignment attachments and assignment submissions.
--
-- Dependencies:
--   02_enums.sql
--   06d_classes.sql
--   06b_students.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TABLE: assignments
-- ============================================================================

CREATE TABLE public.assignments (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    class_id UUID NOT NULL,

    title VARCHAR(200) NOT NULL,

    description TEXT,

    status assignment_status NOT NULL DEFAULT 'draft',

    total_marks NUMERIC(6,2),

    due_at TIMESTAMPTZ NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    CONSTRAINT chk_assignment_marks
        CHECK (
            total_marks IS NULL
            OR total_marks >= 0
        ),

    CONSTRAINT fk_assignments_class
        FOREIGN KEY (class_id)
        REFERENCES public.classes(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

);

COMMENT ON TABLE public.assignments IS
'Assignments issued for a specific class.';


-- ============================================================================
-- TABLE: assignment_attachments
-- ============================================================================

CREATE TABLE public.assignment_attachments (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    assignment_id UUID NOT NULL,

    file_name TEXT NOT NULL,

    file_path TEXT NOT NULL,

    mime_type VARCHAR(255),

    file_size BIGINT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_assignment_attachment_size
        CHECK (
            file_size IS NULL
            OR file_size >= 0
        ),

    CONSTRAINT fk_assignment_attachments_assignment
        FOREIGN KEY (assignment_id)
        REFERENCES public.assignments(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

);

COMMENT ON TABLE public.assignment_attachments IS
'Metadata for assignment files stored in Supabase Storage.';


-- ============================================================================
-- TABLE: assignment_submissions
-- ============================================================================

CREATE TABLE public.assignment_submissions (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    assignment_id UUID NOT NULL,

    student_id UUID NOT NULL,

    submitted_at TIMESTAMPTZ,

    marks_obtained NUMERIC(6,2),

    feedback TEXT,

    file_name TEXT,

    file_path TEXT,

    mime_type VARCHAR(255),

    file_size BIGINT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_submission_marks
        CHECK (
            marks_obtained IS NULL
            OR marks_obtained >= 0
        ),

    CONSTRAINT chk_submission_file_size
        CHECK (
            file_size IS NULL
            OR file_size >= 0
        ),

    CONSTRAINT fk_assignment_submission_assignment
        FOREIGN KEY (assignment_id)
        REFERENCES public.assignments(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_assignment_submission_student
        FOREIGN KEY (student_id)
        REFERENCES public.students(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

);

COMMENT ON TABLE public.assignment_submissions IS
'Student submissions for assignments.';

COMMIT;