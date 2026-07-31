-- =============================================================================
-- Migration : 18_create_student_transaction.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates a transaction-safe stored procedure to insert a new student record
--   across public.users, public.student_profiles, and public.students tables.
--
-- Security:
--   Runs as SECURITY DEFINER to allow write operations on application tables
--   under elevated permissions.
-- =============================================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.create_student_transaction(
    p_auth_user_id UUID,
    p_data JSONB
) RETURNS UUID AS $$
DECLARE
    v_role_id UUID;
    v_institution_id UUID;
    v_profile_id UUID;
    v_student_id UUID;

    -- Extracted variables
    v_full_name VARCHAR(150);
    v_phone VARCHAR(30);
    v_course_id UUID;
    v_batch_id UUID;
    v_roll_number VARCHAR(50);
    v_admission_number VARCHAR(50);
    v_guardian_name VARCHAR(150);
BEGIN
    -- 1. Extract values from JSONB payload
    v_full_name := p_data->>'full_name';
    v_phone := p_data->>'phone';
    v_institution_id := (p_data->>'institution_id')::UUID;
    v_course_id := (p_data->>'course_id')::UUID;
    v_batch_id := (p_data->>'batch_id')::UUID;
    v_roll_number := p_data->>'roll_number';
    v_admission_number := p_data->>'admission_number';
    v_guardian_name := p_data->>'guardian_name';

    -- 2. Validate essential fields
    IF v_full_name IS NULL OR v_full_name = '' THEN
        RAISE EXCEPTION 'Full name is required.';
    END IF;
    IF v_phone IS NULL OR v_phone = '' THEN
        RAISE EXCEPTION 'Phone number is required.';
    END IF;
    IF v_institution_id IS NULL THEN
        RAISE EXCEPTION 'Institution ID is required.';
    END IF;
    IF v_course_id IS NULL THEN
        RAISE EXCEPTION 'Course ID is required.';
    END IF;
    IF v_batch_id IS NULL THEN
        RAISE EXCEPTION 'Batch ID is required.';
    END IF;
    IF v_roll_number IS NULL OR v_roll_number = '' THEN
        RAISE EXCEPTION 'Roll number is required.';
    END IF;
    IF v_admission_number IS NULL OR v_admission_number = '' THEN
        RAISE EXCEPTION 'Admission number is required.';
    END IF;

    -- 3. Resolve the Student Role ID
    SELECT id INTO v_role_id 
    FROM public.roles 
    WHERE name = 'student';

    IF v_role_id IS NULL THEN
        RAISE EXCEPTION 'Role "student" does not exist in the database.';
    END IF;

    -- 4. Insert into public.users
    INSERT INTO public.users (
        id, 
        role_id, 
        institution_id, 
        full_name, 
        phone, 
        status
    ) VALUES (
        p_auth_user_id, 
        v_role_id, 
        v_institution_id, 
        v_full_name, 
        v_phone, 
        'active'
    );

    -- 5. Insert into public.student_profiles
    INSERT INTO public.student_profiles (
        user_id, 
        roll_number, 
        guardian_name
    ) VALUES (
        p_auth_user_id, 
        v_roll_number, 
        v_guardian_name
    ) RETURNING id INTO v_profile_id;

    -- 6. Insert into public.students
    INSERT INTO public.students (
        student_profile_id, 
        course_id, 
        current_batch_id, 
        roll_number, 
        admission_number, 
        status, 
        enrollment_date
    ) VALUES (
        v_profile_id, 
        v_course_id, 
        v_batch_id, 
        v_roll_number, 
        v_admission_number, 
        'active', 
        CURRENT_DATE
    ) RETURNING id INTO v_student_id;

    -- 6.1 Insert into public.batch_students to register batch enrollment
    INSERT INTO public.batch_students (
        batch_id,
        student_id,
        enrolled_at,
        is_active
    ) VALUES (
        v_batch_id,
        v_student_id,
        CURRENT_DATE,
        TRUE
    );

    -- 7. Return newly created student ID
    RETURN v_student_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION public.create_student_transaction(UUID, JSONB)
IS 'Performs atomic transactional inserts for a new student across users, student_profiles, and students tables.';

COMMIT;
