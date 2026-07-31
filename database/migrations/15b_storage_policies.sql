-- =============================================================================
-- Migration : 15b_storage_policies.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates RLS policies for Supabase Storage buckets.
--
-- Dependencies:
--   15a_storage_buckets.sql
--   12c_rls_helper_functions.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TRAINER PROFILE IMAGES
-- ============================================================================

CREATE POLICY trainer_profile_images_select
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'trainer-profile-images'
);

CREATE POLICY trainer_profile_images_insert
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'trainer-profile-images'
);

CREATE POLICY trainer_profile_images_update
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'trainer-profile-images'
);

CREATE POLICY trainer_profile_images_delete
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'trainer-profile-images'
);

-- ============================================================================
-- STUDENT AVATARS (Future Ready)
-- ============================================================================

CREATE POLICY student_avatars_authenticated
ON storage.objects
FOR ALL
TO authenticated
USING (
    bucket_id = 'student-avatars'
)
WITH CHECK (
    bucket_id = 'student-avatars'
);

-- ============================================================================
-- MATERIALS
-- ============================================================================

CREATE POLICY materials_authenticated
ON storage.objects
FOR ALL
TO authenticated
USING (
    bucket_id = 'materials'
)
WITH CHECK (
    bucket_id = 'materials'
);

-- ============================================================================
-- ASSIGNMENT FILES
-- ============================================================================

CREATE POLICY assignment_files_authenticated
ON storage.objects
FOR ALL
TO authenticated
USING (
    bucket_id = 'assignment-files'
)
WITH CHECK (
    bucket_id = 'assignment-files'
);

-- ============================================================================
-- ASSIGNMENT SUBMISSIONS
-- ============================================================================

CREATE POLICY assignment_submissions_authenticated
ON storage.objects
FOR ALL
TO authenticated
USING (
    bucket_id = 'assignment-submissions'
)
WITH CHECK (
    bucket_id = 'assignment-submissions'
);

-- ============================================================================
-- MESSAGE ATTACHMENTS
-- ============================================================================

CREATE POLICY message_attachments_authenticated
ON storage.objects
FOR ALL
TO authenticated
USING (
    bucket_id = 'message-attachments'
)
WITH CHECK (
    bucket_id = 'message-attachments'
);

-- ============================================================================
-- ANNOUNCEMENT FILES
-- ============================================================================

CREATE POLICY announcement_files_authenticated
ON storage.objects
FOR ALL
TO authenticated
USING (
    bucket_id = 'announcement-files'
)
WITH CHECK (
    bucket_id = 'announcement-files'
);

-- ============================================================================
-- NOTICE FILES
-- ============================================================================

CREATE POLICY notice_files_authenticated
ON storage.objects
FOR ALL
TO authenticated
USING (
    bucket_id = 'notice-files'
)
WITH CHECK (
    bucket_id = 'notice-files'
);

-- ============================================================================
-- ACCOUNT EXPORTS
-- ============================================================================

CREATE POLICY account_exports_authenticated
ON storage.objects
FOR ALL
TO authenticated
USING (
    bucket_id = 'account-exports'
)
WITH CHECK (
    bucket_id = 'account-exports'
);

COMMIT;