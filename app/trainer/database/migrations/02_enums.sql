-- =============================================================================
-- Migration : 02_enums.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Define all fixed business domains using PostgreSQL ENUM types.
--
-- Dependencies:
--   01_extensions.sql
-- =============================================================================


-- ============================================================================
-- Identity
-- ============================================================================

CREATE TYPE role_name AS ENUM (
    'super_admin',
    'institute_admin',
    'trainer',
    'student'
);

COMMENT ON TYPE role_name IS
'Supported application roles.';


CREATE TYPE user_status AS ENUM (
    'active',
    'inactive',
    'pending',
    'suspended',
    'archived'
);

COMMENT ON TYPE user_status IS
'Overall account status within the application.';


CREATE TYPE gender AS ENUM (
    'male',
    'female',
    'other',
    'prefer_not_to_say'
);

COMMENT ON TYPE gender IS
'User gender.';


-- ============================================================================
-- User Preferences
-- ============================================================================

CREATE TYPE theme AS ENUM (
    'light',
    'dark',
    'system'
);

COMMENT ON TYPE theme IS
'UI theme preference.';


CREATE TYPE profile_visibility AS ENUM (
    'public',
    'institution',
    'private'
);

COMMENT ON TYPE profile_visibility IS
'Profile visibility level.';


CREATE TYPE contact_permission AS ENUM (
    'everyone',
    'institution_only',
    'nobody'
);

COMMENT ON TYPE contact_permission IS
'Who may contact the user through the platform.';


-- ============================================================================
-- Student
-- ============================================================================

CREATE TYPE student_status AS ENUM (
    'active',
    'graduated',
    'completed',
    'inactive',
    'suspended',
    'dropped'
);

COMMENT ON TYPE student_status IS
'Student academic lifecycle status.';


-- ============================================================================
-- Batch
-- ============================================================================

CREATE TYPE batch_status AS ENUM (
    'planned',
    'upcoming',
    'active',
    'completed',
    'cancelled'
);

COMMENT ON TYPE batch_status IS
'Current batch lifecycle status.';


CREATE TYPE batch_mode AS ENUM (
    'online',
    'offline',
    'hybrid'
);

COMMENT ON TYPE batch_mode IS
'Delivery mode of a batch.';


-- ============================================================================
-- Classes
-- ============================================================================

CREATE TYPE class_status AS ENUM (
    'scheduled',
    'ongoing',
    'completed',
    'cancelled',
    'rescheduled'
);

COMMENT ON TYPE class_status IS
'Current status of a class.';


CREATE TYPE class_mode AS ENUM (
    'online',
    'offline',
    'hybrid'
);

COMMENT ON TYPE class_mode IS
'Delivery mode of an individual class.';


-- ============================================================================
-- Attendance
-- ============================================================================

CREATE TYPE attendance_status AS ENUM (
    'present',
    'absent',
    'late',
    'excused'
);

COMMENT ON TYPE attendance_status IS
'Attendance state for a student.';


-- ============================================================================
-- Assignments
-- ============================================================================

CREATE TYPE assignment_status AS ENUM (
    'draft',
    'published',
    'closed',
    'archived'
);

COMMENT ON TYPE assignment_status IS
'Assignment publication status.';


-- ============================================================================
-- Assessments
-- ============================================================================

CREATE TYPE assessment_status AS ENUM (
    'draft',
    'scheduled',
    'published',
    'completed',
    'archived'
);

COMMENT ON TYPE assessment_status IS
'Assessment lifecycle status.';


-- ============================================================================
-- Learning Materials
-- ============================================================================

CREATE TYPE material_type AS ENUM (
    'document',
    'presentation',
    'video',
    'audio',
    'spreadsheet',
    'archive',
    'link',
    'other'
);

COMMENT ON TYPE material_type IS
'Supported learning material types.';


-- ============================================================================
-- Announcements
-- ============================================================================

CREATE TYPE announcement_status AS ENUM (
    'draft',
    'published',
    'archived'
);

COMMENT ON TYPE announcement_status IS
'Announcement publishing status.';


CREATE TYPE announcement_type AS ENUM (
    'general',
    'academic',
    'event',
    'emergency'
);

COMMENT ON TYPE announcement_type IS
'Announcement category.';


-- ============================================================================
-- Notices
-- ============================================================================

CREATE TYPE notice_status AS ENUM (
    'draft',
    'published',
    'archived'
);

COMMENT ON TYPE notice_status IS
'Notice publishing status.';


-- ============================================================================
-- Feedback
-- ============================================================================

CREATE TYPE feedback_type AS ENUM (
    'course',
    'trainer',
    'class',
    'general'
);

COMMENT ON TYPE feedback_type IS
'Type of student feedback.';


-- ============================================================================
-- Communication
-- ============================================================================

CREATE TYPE conversation_type AS ENUM (
    'direct',
    'group'
);

COMMENT ON TYPE conversation_type IS
'Conversation type.';


CREATE TYPE message_type AS ENUM (
    'text',
    'image',
    'video',
    'audio',
    'file',
    'system'
);

COMMENT ON TYPE message_type IS
'Message content type.';


CREATE TYPE notification_type AS ENUM (
    'assignment',
    'assessment',
    'announcement',
    'notice',
    'message',
    'attendance',
    'class',
    'feedback',
    'system'
);

COMMENT ON TYPE notification_type IS
'Notification category.';


-- ============================================================================
-- Devices
-- ============================================================================

CREATE TYPE device_type AS ENUM (
    'desktop',
    'laptop',
    'tablet',
    'mobile',
    'unknown'
);

COMMENT ON TYPE device_type IS
'Type of connected device.';


-- ============================================================================
-- Account Export
-- ============================================================================

CREATE TYPE export_request_status AS ENUM (
    'pending',
    'processing',
    'completed',
    'failed',
    'expired',
    'cancelled'
);

COMMENT ON TYPE export_request_status IS
'Status of an account export request.';


-- ============================================================================
-- Account Deletion
-- ============================================================================

CREATE TYPE deletion_request_status AS ENUM (
    'pending',
    'approved',
    'rejected',
    'cancelled',
    'completed'
);

COMMENT ON TYPE deletion_request_status IS
'Status of an account deletion request.';