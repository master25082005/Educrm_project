BEGIN;

-- =============================================================================
-- STUDENTS INDEXES
-- =============================================================================

CREATE INDEX IF NOT EXISTS idx_students_student_profile_id
ON public.students(student_profile_id);

CREATE INDEX IF NOT EXISTS idx_students_course_id
ON public.students(course_id);

CREATE INDEX IF NOT EXISTS idx_students_current_batch_id
ON public.students(current_batch_id);

CREATE INDEX IF NOT EXISTS idx_students_status
ON public.students(status);

CREATE INDEX IF NOT EXISTS idx_students_deleted_at
ON public.students(deleted_at);

-- =============================================================================
-- BATCHES & BATCH ENROLLMENTS INDEXES (RLS & Query Optimizations)
-- =============================================================================

CREATE INDEX IF NOT EXISTS idx_batches_trainer_user
ON public.batches(trainer_user_id);

CREATE INDEX IF NOT EXISTS idx_batch_students_student_batch
ON public.batch_students(student_id, batch_id);

CREATE INDEX IF NOT EXISTS idx_batch_students_batch_student
ON public.batch_students(batch_id, student_id);

-- =============================================================================
-- USERS INDEXES
-- =============================================================================

CREATE INDEX IF NOT EXISTS idx_users_institution_id
ON public.users(institution_id);

COMMIT;
