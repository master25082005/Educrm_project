-- =============================================================================
-- Migration : 20260813_storage_policies_fix.sql
-- Purpose   : Create missing RLS policies on storage.objects for all buckets.
--             RLS is already enabled on storage.objects — only policies needed.
-- =============================================================================

-- 1. trainer-profile-images
DROP POLICY IF EXISTS trainer_profile_images_select ON storage.objects;
CREATE POLICY trainer_profile_images_select
ON storage.objects FOR SELECT TO authenticated
USING ( bucket_id = 'trainer-profile-images' );

DROP POLICY IF EXISTS trainer_profile_images_insert ON storage.objects;
CREATE POLICY trainer_profile_images_insert
ON storage.objects FOR INSERT TO authenticated
WITH CHECK ( bucket_id = 'trainer-profile-images' );

DROP POLICY IF EXISTS trainer_profile_images_update ON storage.objects;
CREATE POLICY trainer_profile_images_update
ON storage.objects FOR UPDATE TO authenticated
USING ( bucket_id = 'trainer-profile-images' );

DROP POLICY IF EXISTS trainer_profile_images_delete ON storage.objects;
CREATE POLICY trainer_profile_images_delete
ON storage.objects FOR DELETE TO authenticated
USING ( bucket_id = 'trainer-profile-images' );

-- 2. student-avatars
DROP POLICY IF EXISTS student_avatars_authenticated ON storage.objects;
CREATE POLICY student_avatars_authenticated
ON storage.objects FOR ALL TO authenticated
USING ( bucket_id = 'student-avatars' )
WITH CHECK ( bucket_id = 'student-avatars' );

-- 3. materials
DROP POLICY IF EXISTS materials_authenticated ON storage.objects;
CREATE POLICY materials_authenticated
ON storage.objects FOR ALL TO authenticated
USING ( bucket_id = 'materials' )
WITH CHECK ( bucket_id = 'materials' );

-- 4. assignment-files
DROP POLICY IF EXISTS assignment_files_authenticated ON storage.objects;
CREATE POLICY assignment_files_authenticated
ON storage.objects FOR ALL TO authenticated
USING ( bucket_id = 'assignment-files' )
WITH CHECK ( bucket_id = 'assignment-files' );

-- 5. assignment-submissions
DROP POLICY IF EXISTS assignment_submissions_authenticated ON storage.objects;
CREATE POLICY assignment_submissions_authenticated
ON storage.objects FOR ALL TO authenticated
USING ( bucket_id = 'assignment-submissions' )
WITH CHECK ( bucket_id = 'assignment-submissions' );

-- 6. message-attachments
DROP POLICY IF EXISTS message_attachments_authenticated ON storage.objects;
CREATE POLICY message_attachments_authenticated
ON storage.objects FOR ALL TO authenticated
USING ( bucket_id = 'message-attachments' )
WITH CHECK ( bucket_id = 'message-attachments' );

-- 7. announcement-files
DROP POLICY IF EXISTS announcement_files_authenticated ON storage.objects;
CREATE POLICY announcement_files_authenticated
ON storage.objects FOR ALL TO authenticated
USING ( bucket_id = 'announcement-files' )
WITH CHECK ( bucket_id = 'announcement-files' );

-- 8. notice-files
DROP POLICY IF EXISTS notice_files_authenticated ON storage.objects;
CREATE POLICY notice_files_authenticated
ON storage.objects FOR ALL TO authenticated
USING ( bucket_id = 'notice-files' )
WITH CHECK ( bucket_id = 'notice-files' );

-- 9. account-exports
DROP POLICY IF EXISTS account_exports_authenticated ON storage.objects;
CREATE POLICY account_exports_authenticated
ON storage.objects FOR ALL TO authenticated
USING ( bucket_id = 'account-exports' )
WITH CHECK ( bucket_id = 'account-exports' );
