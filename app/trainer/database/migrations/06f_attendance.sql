-- =============================================================================
-- Migration : 06f_attendance.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Stores attendance records for students on a per-class basis.
--
-- Dependencies:
--   02_enums.sql
--   05a_users.sql
--   06b_students.sql
--   06d_classes.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TABLE: attendance
-- ============================================================================
--
-- Stores attendance for each student for each class.
--
-- Attendance percentages and reports are intentionally NOT stored.
-- They are calculated through SQL views.
--
-- ============================================================================

CREATE TABLE public.attendance (

    --------------------------------------------------------------------------
    -- Identity
    --------------------------------------------------------------------------

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    --------------------------------------------------------------------------
    -- Relationships
    --------------------------------------------------------------------------

    class_id UUID NOT NULL,

    student_id UUID NOT NULL,

    marked_by_user_id UUID,

    --------------------------------------------------------------------------
    -- Attendance
    --------------------------------------------------------------------------

    status attendance_status NOT NULL,

    check_in_at TIMESTAMPTZ,

    remarks TEXT,

    --------------------------------------------------------------------------
    -- Audit
    --------------------------------------------------------------------------

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    --------------------------------------------------------------------------
    -- Constraints
    --------------------------------------------------------------------------

    CONSTRAINT chk_attendance_checkin
        CHECK (
            check_in_at IS NULL
            OR check_in_at >= created_at
        ),

    --------------------------------------------------------------------------
    -- Foreign Keys
    --------------------------------------------------------------------------

    CONSTRAINT fk_attendance_class
        FOREIGN KEY (class_id)
        REFERENCES public.classes(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_attendance_student
        FOREIGN KEY (student_id)
        REFERENCES public.students(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_attendance_marked_by
        FOREIGN KEY (marked_by_user_id)
        REFERENCES public.users(id)
        ON UPDATE CASCADE
        ON DELETE SET NULL

);

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE public.attendance IS
'Stores attendance records for students on a per-class basis. Attendance metrics are calculated through reporting views.';

COMMENT ON COLUMN public.attendance.id IS
'Primary key for the attendance record.';

COMMENT ON COLUMN public.attendance.class_id IS
'Class for which attendance is recorded.';

COMMENT ON COLUMN public.attendance.student_id IS
'Academic student whose attendance is recorded.';

COMMENT ON COLUMN public.attendance.marked_by_user_id IS
'User who recorded or updated the attendance.';

COMMENT ON COLUMN public.attendance.status IS
'Attendance status for the student.';

COMMENT ON COLUMN public.attendance.check_in_at IS
'Optional timestamp when the student checked in.';

COMMENT ON COLUMN public.attendance.remarks IS
'Optional notes about the attendance record.';

COMMENT ON COLUMN public.attendance.created_at IS
'Timestamp when the attendance record was created.';

COMMENT ON COLUMN public.attendance.updated_at IS
'Timestamp when the attendance record was last updated.';

COMMIT;