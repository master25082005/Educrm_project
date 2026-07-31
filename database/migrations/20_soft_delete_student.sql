-- =============================================================================
-- Migration : 20_soft_delete_student.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Soft deletes a student record atomically, synchronizing status fields
--   and preserving authentication & profile histories to support recovery.
--
-- Security:
--   Runs as SECURITY DEFINER to allow writes on application tables
--   under elevated permissions.
-- =============================================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.soft_delete_student(
    p_student_id UUID,
    p_trainer_user_id UUID
) RETURNS UUID AS $$
DECLARE
    v_profile_id UUID;
    v_user_id UUID;
BEGIN
    -- 1. Resolve student profile and user identifiers
    SELECT s.student_profile_id, sp.user_id INTO v_profile_id, v_user_id
    FROM public.students s
    JOIN public.student_profiles sp ON sp.id = s.student_profile_id
    WHERE s.id = p_student_id;

    IF v_profile_id IS NULL OR v_user_id IS NULL THEN
        RAISE EXCEPTION 'NOT_FOUND';
    END IF;

    -- 2. Authorization: Verify trainer teaches the student's batch
    IF NOT EXISTS (
        SELECT 1
        FROM public.batch_students bs
        JOIN public.batches b ON b.id = bs.batch_id
        WHERE bs.student_id = p_student_id
          AND b.trainer_user_id = p_trainer_user_id
    ) THEN
        RAISE EXCEPTION 'UNAUTHORIZED';
    END IF;

    -- 3. State Check: Verify student is not already soft deleted
    IF EXISTS (
        SELECT 1
        FROM public.students
        WHERE id = p_student_id
          AND deleted_at IS NOT NULL
    ) THEN
        RAISE EXCEPTION 'ALREADY_DELETED';
    END IF;

    -- 4. Atomic Updates with Status Synchronization
    
    -- Soft delete only.
    -- auth.users, public.users and student_profiles are intentionally preserved
    -- to support future restoration of student records and historical auditing.
    
    -- A. Flag the core student record as soft deleted and inactive
    UPDATE public.students
    SET status = 'inactive'::public.student_status,
        deleted_at = NOW(),
        updated_at = NOW()
    WHERE id = p_student_id;

    -- B. Deactivate the student's user account to block login authentication
    UPDATE public.users
    SET status = 'inactive'::public.user_status,
        updated_at = NOW()
    WHERE id = v_user_id;

    -- 5. Return the soft-deleted student ID
    RETURN p_student_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION public.soft_delete_student(UUID, UUID)
IS 'Performs atomic soft deletion on a student, deactivating system login while preserving auditing details.';

COMMIT;
