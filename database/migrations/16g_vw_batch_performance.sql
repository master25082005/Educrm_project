-- ============================================================================
-- Migration : 16g_vw_batch_performance.sql
-- Purpose   : Batch performance reporting view
-- Database  : PostgreSQL 16
-- Platform  : Supabase
--
-- Returns one row per batch with student, class, attendance,
-- assignment and assessment performance metrics computed entirely
-- from normalized tables.
--
-- Soft-deleted records are excluded where applicable.
-- ============================================================================

BEGIN;

DROP VIEW IF EXISTS public.vw_batch_performance CASCADE;

CREATE VIEW public.vw_batch_performance AS
WITH student_counts AS (
    SELECT
        bs.batch_id,
        COUNT(DISTINCT bs.student_id) AS total_students
    FROM public.batch_students bs
    WHERE bs.is_active = TRUE
    GROUP BY bs.batch_id
),

class_counts AS (
    SELECT
        c.batch_id,
        COUNT(*) AS total_classes
    FROM public.classes c
    WHERE c.deleted_at IS NULL
    GROUP BY c.batch_id
),

attendance_summary AS (
    SELECT
        c.batch_id,
        COUNT(a.id) AS attendance_records,
        COUNT(*) FILTER (WHERE a.status = 'present') AS present_count,
        COUNT(*) FILTER (WHERE a.status = 'absent') AS absent_count,
        COUNT(*) FILTER (WHERE a.status = 'late') AS late_count,
        COUNT(*) FILTER (WHERE a.status = 'excused') AS excused_count
    FROM public.classes c
    INNER JOIN public.attendance a
        ON a.class_id = c.id
    WHERE c.deleted_at IS NULL
    GROUP BY c.batch_id
),

assignment_summary AS (
    SELECT
        c.batch_id,
        COUNT(DISTINCT a.id) AS total_assignments,
        COUNT(sub.id) AS submissions,
        AVG(sub.marks_obtained) AS average_assignment_marks
    FROM public.classes c
    LEFT JOIN public.assignments a
        ON a.class_id = c.id
       AND a.deleted_at IS NULL
    LEFT JOIN public.assignment_submissions sub
        ON sub.assignment_id = a.id
    WHERE c.deleted_at IS NULL
    GROUP BY c.batch_id
),

assessment_summary AS (
    SELECT
        c.batch_id,
        COUNT(DISTINCT ass.id) AS total_assessments,
        COUNT(sub.id) AS submissions,
        AVG(sub.marks_obtained) AS average_assessment_marks
    FROM public.classes c
    LEFT JOIN public.assessments ass
        ON ass.class_id = c.id
       AND ass.deleted_at IS NULL
    LEFT JOIN public.assessment_submissions sub
        ON sub.assessment_id = ass.id
    WHERE c.deleted_at IS NULL
    GROUP BY c.batch_id
)

SELECT
    b.id AS batch_id,
    b.name AS batch_name,
    b.code AS batch_code,

    b.trainer_user_id,
    u.full_name AS trainer_name,

    crs.id AS course_id,
    crs.name AS course_name,

    COALESCE(sc.total_students, 0) AS total_students,
    COALESCE(cc.total_classes, 0) AS total_classes,

    COALESCE(att.attendance_records, 0) AS attendance_records,
    COALESCE(att.present_count, 0) AS present_count,
    COALESCE(att.absent_count, 0) AS absent_count,
    COALESCE(att.late_count, 0) AS late_count,
    COALESCE(att.excused_count, 0) AS excused_count,

    COALESCE(asg.total_assignments, 0) AS total_assignments,
    COALESCE(asg.submissions, 0) AS assignment_submissions,
    ROUND(
        COALESCE(asg.average_assignment_marks, 0)::numeric,
        2
    ) AS average_assignment_marks,

    COALESCE(ass.total_assessments, 0) AS total_assessments,
    COALESCE(ass.submissions, 0) AS assessment_submissions,
    ROUND(
        COALESCE(ass.average_assessment_marks, 0)::numeric,
        2
    ) AS average_assessment_marks

FROM public.batches b

INNER JOIN public.users u
    ON u.id = b.trainer_user_id
   AND u.deleted_at IS NULL

INNER JOIN public.courses crs
    ON crs.id = b.course_id
   AND crs.deleted_at IS NULL

LEFT JOIN student_counts sc
    ON sc.batch_id = b.id

LEFT JOIN class_counts cc
    ON cc.batch_id = b.id

LEFT JOIN attendance_summary att
    ON att.batch_id = b.id

LEFT JOIN assignment_summary asg
    ON asg.batch_id = b.id

LEFT JOIN assessment_summary ass
    ON ass.batch_id = b.id

WHERE
    b.deleted_at IS NULL

ORDER BY
    crs.name,
    b.name;

COMMENT ON VIEW public.vw_batch_performance IS
'Returns one row per batch with aggregated student, class, attendance, assignment and assessment performance metrics derived entirely from normalized academic tables.';

COMMIT;