-- =============================================================================
-- Migration : 15a_storage_buckets.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates all required Supabase Storage buckets.
--
-- Dependencies:
--   None
-- =============================================================================

BEGIN;

INSERT INTO storage.buckets (id, name, public)
VALUES
    ('trainer-profile-images', 'trainer-profile-images', FALSE),
    ('student-avatars', 'student-avatars', FALSE),
    ('materials', 'materials', FALSE),
    ('assignment-files', 'assignment-files', FALSE),
    ('assignment-submissions', 'assignment-submissions', FALSE),
    ('message-attachments', 'message-attachments', FALSE),
    ('announcement-files', 'announcement-files', FALSE),
    ('notice-files', 'notice-files', FALSE),
    ('account-exports', 'account-exports', FALSE)
ON CONFLICT (id) DO NOTHING;

COMMIT;