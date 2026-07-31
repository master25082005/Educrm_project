-- =============================================================================
-- Migration : 14b_academic_rls.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Enables RLS and creates Trainer Portal policies for the academic module.
--
-- Dependencies:
--   12c_rls_helper_functions.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- ENABLE RLS
-- ============================================================================

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batch_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignment_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- BATCHES
-- ============================================================================

CREATE POLICY batches_trainer_access
ON public.batches
FOR ALL
USING (
    trainer_user_id = auth.uid()
);

-- ============================================================================
-- CLASSES
-- ============================================================================

CREATE POLICY classes_trainer_access
ON public.classes
FOR ALL
USING (
    EXISTS (
        SELECT 1
        FROM public.batches b
        WHERE b.id = classes.batch_id
          AND b.trainer_user_id = auth.uid()
    )
);

-- ============================================================================
-- MATERIALS
-- ============================================================================

CREATE POLICY materials_trainer_access
ON public.materials
FOR ALL
USING (
    EXISTS (
        SELECT 1
        FROM public.classes c
        JOIN public.batches b
          ON b.id = c.batch_id
        WHERE c.id = materials.class_id
          AND b.trainer_user_id = auth.uid()
    )
);

-- ============================================================================
-- ASSIGNMENTS
-- ============================================================================

CREATE POLICY assignments_trainer_access
ON public.assignments
FOR ALL
USING (
    EXISTS (
        SELECT 1
        FROM public.classes c
        JOIN public.batches b
          ON b.id = c.batch_id
        WHERE c.id = assignments.class_id
          AND b.trainer_user_id = auth.uid()
    )
);

-- ============================================================================
-- ASSESSMENTS
-- ============================================================================

CREATE POLICY assessments_trainer_access
ON public.assessments
FOR ALL
USING (
    EXISTS (
        SELECT 1
        FROM public.classes c
        JOIN public.batches b
          ON b.id = c.batch_id
        WHERE c.id = assessments.class_id
          AND b.trainer_user_id = auth.uid()
    )
);

-- ============================================================================
-- ATTENDANCE
-- ============================================================================

CREATE POLICY attendance_trainer_access
ON public.attendance
FOR ALL
USING (
    EXISTS (
        SELECT 1
        FROM public.classes c
        JOIN public.batches b
          ON b.id = c.batch_id
        WHERE c.id = attendance.class_id
          AND b.trainer_user_id = auth.uid()
    )
);

-- ============================================================================
-- STUDENTS
-- ============================================================================

CREATE POLICY students_trainer_access
ON public.students
FOR SELECT
USING (
    EXISTS (
        SELECT 1
        FROM public.batch_students bs
        JOIN public.batches b
          ON b.id = bs.batch_id
        WHERE bs.student_id = students.id
          AND b.trainer_user_id = auth.uid()
    )
);

COMMIT;