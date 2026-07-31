-- ============================================================================
-- Migration : 16i_vw_trainer_performance.sql
-- Purpose   : Trainer performance reporting view
-- Database  : PostgreSQL 16
-- Platform  : Supabase
--
-- Returns one row per trainer with aggregated teaching, attendance,
-- assignment and assessment metrics computed from normalized tables.
--
-- Soft-deleted records are excluded where applicable.
-- ============================================================================

BEGIN;

DROP VIEW IF EXISTS public.vw_trainer_performance CASCADE;

CREATE VIEW public.vw_trainer_performance AS

WITH batch_summary AS (
    SELECT
        b.trainer_user_id,
        COUNT(*) AS total_batches
    FROM public.batches b
    WHERE b.deleted_at IS NULL
    GROUP BY b.trainer_user_id
),

student_summary AS (
    SELECT
        b.trainer_user_id,
        COUNT(DISTINCT bs.student_id) AS total_students
    FROM public.batches b
    INNER JOIN public.batch_students bs
        ON bs.batch_id = b.id
       AND bs.is_active = TRUE
    WHERE b.deleted_at IS NULL
    GROUP BY b.trainer_user_id
),

class_summary AS (
    SELECT
        b.trainer_user_id,
        COUNT(c.id) AS total_classes
    FROM public.batches b
    INNER JOIN public.classes c
        ON c.batch_id = b.id
       AND c.deleted_at IS NULL
    WHERE b.deleted_at IS NULL
    GROUP BY b.trainer_user_id
),

attendance_summary AS (
    SELECT
        b.trainer_user_id,
        COUNT(a.id) AS attendance_records,
        COUNT(*) FILTER (WHERE a.status = 'present') AS present_count,
        COUNT(*) FILTER (WHERE a.status = 'absent') AS absent_count,
        COUNT(*) FILTER (WHERE a.status = 'late') AS late_count,
        COUNT(*) FILTER (WHERE a.status = 'excused') AS excused_count
    FROM public.batches b
    INNER JOIN public.classes c
        ON c.batch_id = b.id
       AND c.deleted_at IS NULL
    INNER JOIN public.attendance a
        ON a.class_id = c.id
    WHERE b.deleted_at IS NULL
    GROUP BY b.trainer_user_id
),

assignment_summary AS (
    SELECT
        b.trainer_user_id,
        COUNT(DISTINCT assn.id) AS total_assignments,
        COUNT(sub.id) AS assignment_submissions,
        AVG(sub.marks_obtained) AS average_assignment_marks
    FROM public.batches b
    INNER JOIN public.classes c
        ON c.batch_id = b.id
       AND c.deleted_at IS NULL
    LEFT JOIN public.assignments assn
        ON assn.class_id = c.id
       AND assn.deleted_at IS NULL
    LEFT JOIN public.assignment_submissions sub
        ON sub.assignment_id = assn.id
    WHERE b.deleted_at IS NULL
    GROUP BY b.trainer_user_id
),

assessment_summary AS (
    SELECT
        b.trainer_user_id,
        COUNT(DISTINCT asm.id) AS total_assessments,
        COUNT(sub.id) AS assessment_submissions,
        AVG(sub.marks_obtained) AS average_assessment_marks
    FROM public.batches b
    INNER JOIN public.classes c
        ON c.batch_id = b.id
       AND c.deleted_at IS NULL
    LEFT JOIN public.assessments asm
        ON asm.class_id = c.id
       AND asm.deleted_at IS NULL
    LEFT JOIN public.assessment_submissions sub
        ON sub.assessment_id = asm.id
    WHERE b.deleted_at IS NULL
    GROUP BY b.trainer_user_id
)

SELECT
    u.id AS trainer_user_id,
    u.full_name AS trainer_name,

    tp.employee_id,
    tp.designation,
    tp.specialization,

    COALESCE(bs.total_batches, 0) AS total_batches,
    COALESCE(ss.total_students, 0) AS total_students,
    COALESCE(cs.total_classes, 0) AS total_classes,

    COALESCE(att.attendance_records, 0) AS attendance_records,
    COALESCE(att.present_count, 0) AS present_count,
    COALESCE(att.absent_count, 0) AS absent_count,
    COALESCE(att.late_count, 0) AS late_count,
    COALESCE(att.excused_count, 0) AS excused_count,

    COALESCE(asg.total_assignments, 0) AS total_assignments,
    COALESCE(asg.assignment_submissions, 0) AS assignment_submissions,
    ROUND(
        COALESCE(asg.average_assignment_marks, 0)::numeric,
        2
    ) AS average_assignment_marks,

    COALESCE(asm.total_assessments, 0) AS total_assessments,
    COALESCE(asm.assessment_submissions, 0) AS assessment_submissions,
    ROUND(
        COALESCE(asm.average_assessment_marks, 0)::numeric,
        2
    ) AS average_assessment_marks

FROM public.users u

INNER JOIN public.trainer_profiles tp
    ON tp.user_id = u.id

LEFT JOIN batch_summary bs
    ON bs.trainer_user_id = u.id

LEFT JOIN student_summary ss
    ON ss.trainer_user_id = u.id

LEFT JOIN class_summary cs
    ON cs.trainer_user_id = u.id

LEFT JOIN attendance_summary att
    ON att.trainer_user_id = u.id

LEFT JOIN assignment_summary asg
    ON asg.trainer_user_id = u.id

LEFT JOIN assessment_summary asm
    ON asm.trainer_user_id = u.id

WHERE
    u.deleted_at IS NULL

ORDER BY
    u.full_name;

COMMENT ON VIEW public.vw_trainer_performance IS
'Returns one row per trainer with aggregated batch, student, class, attendance, assignment and assessment performance metrics derived entirely from normalized LMS tables.';

COMMIT;