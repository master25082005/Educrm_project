-- =============================================================================
-- Migration : 10a_relationships.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Adds deferred foreign key relationships that could not be created in
--   earlier migrations due to dependency order.
--
-- Dependencies:
--   06b_students.sql
--   06c_batches.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- STUDENTS → CURRENT BATCH
-- ============================================================================
--
-- A student's current active batch.
--
-- Historical batch enrollments remain in batch_students.
--
-- current_batch_id is a convenience relationship representing the student's
-- current batch only.
--
-- ============================================================================

ALTER TABLE public.students

ADD CONSTRAINT fk_students_current_batch
FOREIGN KEY (current_batch_id)
REFERENCES public.batches(id)
ON UPDATE CASCADE
ON DELETE SET NULL;

COMMIT;