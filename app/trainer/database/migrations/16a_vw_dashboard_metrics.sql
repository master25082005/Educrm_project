-- ============================================================================
-- Migration : 16a_vw_dashboard_metrics.sql
-- Purpose   : Trainer dashboard summary metrics
-- Database  : PostgreSQL 16
-- Platform  : Supabase
--
-- This migration creates a single dashboard view that returns one row per
-- trainer with aggregate counts derived from the normalized academic schema.
--
-- Metrics:
--   • total_students
--   • active_batches
--   • total_classes
--   • total_assignments
--   • total_assessments
--
-- Soft-deleted records are excluded where applicable.
-- ============================================================================

BEGIN;

DROP VIEW IF EXISTS public.vw_dashboard_metrics CASCADE;

CREATE VIEW public.vw_dashboard_metrics AS
WITH trainer_batches AS (
    SELECT
        b.id,
        b.trainer_user_id
    FROM public.batches AS b
    WHERE b.deleted_at IS NULL
),
trainer_students AS (
    SELECT
        tb.trainer_user_id,
        COUNT(DISTINCT bs.student_id) AS total_students
    FROM trainer_batches tb
    LEFT JOIN public.batch_students bs
        ON bs.batch_id = tb.id
       AND bs.is_active = TRUE
    GROUP BY tb.trainer_user_id
),
trainer_batch_counts AS (
    SELECT
        trainer_user_id,
        COUNT(*) AS active_batches
    FROM trainer_batches
    GROUP BY trainer_user_id
),
trainer_class_counts AS (
    SELECT
        tb.trainer_user_id,
        COUNT(c.id) AS total_classes
    FROM trainer_batches tb
    LEFT JOIN public.classes c
        ON c.batch_id = tb.id
       AND c.deleted_at IS NULL
    GROUP BY tb.trainer_user_id
),
trainer_assignment_counts AS (
    SELECT
        tb.trainer_user_id,
        COUNT(a.id) AS total_assignments
    FROM trainer_batches tb
    LEFT JOIN public.classes c
        ON c.batch_id = tb.id
       AND c.deleted_at IS NULL
    LEFT JOIN public.assignments a
        ON a.class_id = c.id
       AND a.deleted_at IS NULL
    GROUP BY tb.trainer_user_id
),
trainer_assessment_counts AS (
    SELECT
        tb.trainer_user_id,
        COUNT(ass.id) AS total_assessments
    FROM trainer_batches tb
    LEFT JOIN public.classes c
        ON c.batch_id = tb.id
       AND c.deleted_at IS NULL
    LEFT JOIN public.assessments ass
        ON ass.class_id = c.id
       AND ass.deleted_at IS NULL
    GROUP BY tb.trainer_user_id
)
SELECT
    u.id AS trainer_user_id,
    u.full_name AS trainer_name,
    COALESCE(ts.total_students, 0)      AS total_students,
    COALESCE(tb.active_batches, 0)      AS active_batches,
    COALESCE(tc.total_classes, 0)       AS total_classes,
    COALESCE(ta.total_assignments, 0)   AS total_assignments,
    COALESCE(tm.total_assessments, 0)   AS total_assessments
FROM public.users u
INNER JOIN public.trainer_profiles tp
    ON tp.user_id = u.id
LEFT JOIN trainer_students ts
    ON ts.trainer_user_id = u.id
LEFT JOIN trainer_batch_counts tb
    ON tb.trainer_user_id = u.id
LEFT JOIN trainer_class_counts tc
    ON tc.trainer_user_id = u.id
LEFT JOIN trainer_assignment_counts ta
    ON ta.trainer_user_id = u.id
LEFT JOIN trainer_assessment_counts tm
    ON tm.trainer_user_id = u.id
WHERE u.deleted_at IS NULL;

COMMENT ON VIEW public.vw_dashboard_metrics IS
'Returns one dashboard summary row per trainer including total students, active batches, classes, assignments and assessments derived from the normalized academic schema.';

COMMIT;