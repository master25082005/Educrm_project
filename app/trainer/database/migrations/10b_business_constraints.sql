-- =============================================================================
-- Migration : 10b_business_constraints.sql (Continue)
-- =============================================================================

BEGIN;

-- ============================================================================
-- COURSES
-- ============================================================================

ALTER TABLE public.courses
ADD CONSTRAINT uq_courses_institution_name
UNIQUE (institution_id, name);

ALTER TABLE public.courses
ADD CONSTRAINT uq_courses_institution_code
UNIQUE (institution_id, code);

-- ============================================================================
-- BATCHES
-- ============================================================================

ALTER TABLE public.batches
ADD CONSTRAINT uq_batches_course_code
UNIQUE (course_id, code);

-- ============================================================================
-- BATCH ENROLLMENT
-- ============================================================================

ALTER TABLE public.batch_students
ADD CONSTRAINT uq_batch_students
UNIQUE (batch_id, student_id);

-- ============================================================================
-- ATTENDANCE
-- ============================================================================

ALTER TABLE public.attendance
ADD CONSTRAINT uq_attendance_class_student
UNIQUE (class_id, student_id);

-- ============================================================================
-- ASSIGNMENT SUBMISSIONS
-- ============================================================================

ALTER TABLE public.assignment_submissions
ADD CONSTRAINT uq_assignment_submission
UNIQUE (assignment_id, student_id);

-- ============================================================================
-- ASSESSMENT SUBMISSIONS
-- ============================================================================

ALTER TABLE public.assessment_submissions
ADD CONSTRAINT uq_assessment_submission
UNIQUE (assessment_id, student_id);

-- ============================================================================
-- CONVERSATION MEMBERS
-- ============================================================================

ALTER TABLE public.conversation_members
ADD CONSTRAINT uq_conversation_member
UNIQUE (conversation_id, user_id);

COMMIT;