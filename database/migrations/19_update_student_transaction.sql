-- =============================================================================
-- Migration : 19_update_student_transaction.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates a transaction-safe stored procedure to update student profile
--   and academic enrollment details atomically across users, student_profiles,
--   and students tables, with strict trainer assignment validation.
--
-- Security:
--   Runs as SECURITY DEFINER to allow updates on application tables
--   under elevated permissions.
-- =============================================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.update_student_transaction(
    p_student_id UUID,
    p_trainer_user_id UUID,
    p_data JSONB
) RETURNS UUID AS $$
DECLARE
    -- Extracted variables
    v_full_name VARCHAR(150);
    v_phone VARCHAR(30);
    v_course_id UUID;
    v_batch_id UUID;
    v_guardian_name VARCHAR(150);
    v_status_str VARCHAR(50);
    
    -- Intermediate variables
    v_profile_id UUID;
    v_user_id UUID;
    v_user_status public.user_status;
    v_student_status public.student_status;
    v_old_batch_id UUID;
BEGIN
    -- 1. Extract values from JSONB payload
    v_full_name := p_data->>'full_name';
    v_phone := p_data->>'phone';
    v_course_id := (p_data->>'course_id')::UUID;
    v_batch_id := (p_data->>'batch_id')::UUID;
    v_guardian_name := p_data->>'guardian_name';
    v_status_str := p_data->>'status';

    -- 2. Validate essential fields
    IF v_full_name IS NULL OR v_full_name = '' THEN
        RAISE EXCEPTION 'Full name is required.';
    END IF;
    IF v_phone IS NULL OR v_phone = '' THEN
        RAISE EXCEPTION 'Phone number is required.';
    END IF;
    IF v_course_id IS NULL THEN
        RAISE EXCEPTION 'Course ID is required.';
    END IF;
    IF v_batch_id IS NULL THEN
        RAISE EXCEPTION 'Batch ID is required.';
    END IF;
    IF v_status_str IS NULL OR v_status_str = '' THEN
        RAISE EXCEPTION 'Status is required.';
    END IF;

    -- 3. Resolve the target student's relational identifiers
    SELECT s.student_profile_id, sp.user_id INTO v_profile_id, v_user_id
    FROM public.students s
    JOIN public.student_profiles sp ON sp.id = s.student_profile_id
    WHERE s.id = p_student_id
      AND s.deleted_at IS NULL;

    IF v_profile_id IS NULL OR v_user_id IS NULL THEN
        RAISE EXCEPTION 'Student record not found or has been deleted.';
    END IF;

    -- 4. Authorization: Verify trainer is currently assigned to the student (via active batch)
    IF NOT EXISTS (
        SELECT 1
        FROM public.batch_students bs
        JOIN public.batches b ON b.id = bs.batch_id
        WHERE bs.student_id = p_student_id
          AND b.trainer_user_id = p_trainer_user_id
    ) THEN
        RAISE EXCEPTION 'Unauthorized: Trainer is not assigned to this student.';
    END IF;

    -- 5. Authorization: Verify trainer teaches the newly selected batch
    IF NOT EXISTS (
        SELECT 1
        FROM public.batches b
        WHERE b.id = v_batch_id
          AND b.trainer_user_id = p_trainer_user_id
    ) THEN
        RAISE EXCEPTION 'Unauthorized: Selected batch is not assigned to this trainer.';
    END IF;

    -- 6. Validate new batch belongs to new course
    IF NOT EXISTS (
        SELECT 1
        FROM public.batches b
        WHERE b.id = v_batch_id
          AND b.course_id = v_course_id
    ) THEN
        RAISE EXCEPTION 'Inconsistent batch assignment: Selected batch does not belong to the selected course.';
    END IF;

    -- 7. Explicit status mapping
    CASE lower(v_status_str)
        WHEN 'active' THEN
            v_student_status := 'active'::public.student_status;
            v_user_status := 'active'::public.user_status;
        WHEN 'inactive' THEN
            v_student_status := 'inactive'::public.student_status;
            v_user_status := 'inactive'::public.user_status;
        WHEN 'completed' THEN
            v_student_status := 'completed'::public.student_status;
            v_user_status := 'inactive'::public.user_status; -- completed students cannot log in
        WHEN 'withdrawn' THEN
            v_student_status := 'withdrawn'::public.student_status;
            v_user_status := 'inactive'::public.user_status;
        ELSE
            RAISE EXCEPTION 'Invalid student status value.';
    END CASE;

    -- 8. Atomic Updates with Timestamps
    -- A. Update public.users
    UPDATE public.users
    SET full_name = v_full_name,
        phone = v_phone,
        status = v_user_status,
        updated_at = NOW()
    WHERE id = v_user_id;

    -- B. Update public.student_profiles
    UPDATE public.student_profiles
    SET guardian_name = v_guardian_name,
        updated_at = NOW()
    WHERE id = v_profile_id;

    -- Retrieve old current_batch_id to check for batch modification
    SELECT current_batch_id INTO v_old_batch_id
    FROM public.students
    WHERE id = p_student_id;

    -- C. Update public.students
    UPDATE public.students
    SET course_id = v_course_id,
        current_batch_id = v_batch_id,
        status = v_student_status,
        updated_at = NOW()
    WHERE id = p_student_id;

    -- D. Synchronize public.batch_students table
    IF v_old_batch_id IS DISTINCT FROM v_batch_id THEN
        -- Deactivate old active enrollments
        UPDATE public.batch_students
        SET completed_at = CURRENT_DATE,
            is_active = FALSE,
            updated_at = NOW()
        WHERE student_id = p_student_id
          AND is_active = TRUE;

        -- Insert new active enrollment
        INSERT INTO public.batch_students (
            batch_id,
            student_id,
            enrolled_at,
            is_active
        ) VALUES (
            v_batch_id,
            p_student_id,
            CURRENT_DATE,
            TRUE
        );
    ELSE
        -- Ensure at least one active enrollment exists for this batch
        IF NOT EXISTS (
            SELECT 1 
            FROM public.batch_students 
            WHERE student_id = p_student_id 
              AND batch_id = v_batch_id 
              AND is_active = TRUE
        ) THEN
            INSERT INTO public.batch_students (
                batch_id,
                student_id,
                enrolled_at,
                is_active
            ) VALUES (
                v_batch_id,
                p_student_id,
                CURRENT_DATE,
                TRUE
            );
        END IF;
    END IF;

    -- 9. Return the student ID
    RETURN p_student_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION public.update_student_transaction(UUID, UUID, JSONB)
IS 'Atomically updates student tables (users, student_profiles, students) with strict authorization checks.';

COMMIT;
