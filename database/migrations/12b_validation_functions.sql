-- =============================================================================
-- Migration : 12b_validation_functions.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates reusable business validation trigger functions.
--
-- Dependencies:
--   12a_common_functions.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- FUNCTION: validate_assignment_submission()
-- ============================================================================

CREATE OR REPLACE FUNCTION public.validate_assignment_submission()
RETURNS TRIGGER
LANGUAGE plpgsql
AS
$$
DECLARE
    v_total_marks NUMERIC(6,2);
BEGIN

    IF NEW.marks_obtained IS NULL THEN
        RETURN NEW;
    END IF;

    SELECT total_marks
    INTO v_total_marks
    FROM public.assignments
    WHERE id = NEW.assignment_id;

    IF NEW.marks_obtained > v_total_marks THEN
        RAISE EXCEPTION
            'Assignment marks (%.2f) cannot exceed total marks (%.2f).',
            NEW.marks_obtained,
            v_total_marks;
    END IF;

    RETURN NEW;

END;
$$;

COMMENT ON FUNCTION public.validate_assignment_submission()
IS 'Ensures assignment marks do not exceed the assignment total marks.';


-- ============================================================================
-- FUNCTION: validate_assessment_submission()
-- ============================================================================

CREATE OR REPLACE FUNCTION public.validate_assessment_submission()
RETURNS TRIGGER
LANGUAGE plpgsql
AS
$$
DECLARE
    v_total_marks NUMERIC(6,2);
BEGIN

    IF NEW.marks_obtained IS NULL THEN
        RETURN NEW;
    END IF;

    SELECT total_marks
    INTO v_total_marks
    FROM public.assessments
    WHERE id = NEW.assessment_id;

    IF NEW.marks_obtained > v_total_marks THEN
        RAISE EXCEPTION
            'Assessment marks (%.2f) cannot exceed total marks (%.2f).',
            NEW.marks_obtained,
            v_total_marks;
    END IF;

    RETURN NEW;

END;
$$;

COMMENT ON FUNCTION public.validate_assessment_submission()
IS 'Ensures assessment marks do not exceed the assessment total marks.';


-- ============================================================================
-- FUNCTION: validate_student_identifiers()
-- ============================================================================

CREATE OR REPLACE FUNCTION public.validate_student_identifiers()
RETURNS TRIGGER
LANGUAGE plpgsql
AS
$$
DECLARE
    v_institution_id UUID;
BEGIN

    --------------------------------------------------------------------------
    -- Resolve institution through the student's course
    --------------------------------------------------------------------------

    SELECT c.institution_id
    INTO v_institution_id
    FROM public.courses c
    WHERE c.id = NEW.course_id;

    --------------------------------------------------------------------------
    -- Admission Number
    --------------------------------------------------------------------------

    IF NEW.admission_number IS NOT NULL THEN

        IF EXISTS (

            SELECT 1
            FROM public.students s
            JOIN public.courses c
              ON c.id = s.course_id

            WHERE c.institution_id = v_institution_id
              AND s.admission_number = NEW.admission_number
              AND s.id <> COALESCE(NEW.id, gen_random_uuid())

        ) THEN

            RAISE EXCEPTION
            'Admission number "%" already exists in this institution.',
            NEW.admission_number;

        END IF;

    END IF;

    --------------------------------------------------------------------------
    -- Roll Number
    --------------------------------------------------------------------------

    IF NEW.roll_number IS NOT NULL THEN

        IF EXISTS (

            SELECT 1
            FROM public.students s
            JOIN public.courses c
              ON c.id = s.course_id

            WHERE c.institution_id = v_institution_id
              AND s.roll_number = NEW.roll_number
              AND s.id <> COALESCE(NEW.id, gen_random_uuid())

        ) THEN

            RAISE EXCEPTION
            'Roll number "%" already exists in this institution.',
            NEW.roll_number;

        END IF;

    END IF;

    RETURN NEW;

END;
$$;

COMMENT ON FUNCTION public.validate_student_identifiers()
IS 'Ensures admission numbers and roll numbers are unique within an institution.';

COMMIT;