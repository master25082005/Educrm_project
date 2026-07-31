-- ============================================================================
-- Migration : 16f_vw_student_performance.sql
-- Purpose   : Student performance reporting view
-- Database  : PostgreSQL 16
-- Platform  : Supabase
--
-- Returns one row per student with assignment, assessment, attendance,
-- and enrollment metrics computed entirely from normalized tables.
--
-- Soft-deleted records are excluded where applicable.
-- ============================================================================

BEGIN;

DROP VIEW IF EXISTS public.vw_student_performance CASCADE;

CREATE VIEW public.vw_student_performance AS
WITH attendance_summary AS (
    SELECT
        a.student_id,
        COUNT(*) AS attendance_records,
        COUNT(*) FILTER (WHERE a.status = 'present') AS present_count,
        COUNT(*) FILTER (WHERE a.status = 'absent') AS absent_count,
        COUNT(*) FILTER (WHERE a.status = 'late') AS late_count,
        COUNT(*) FILTER (WHERE a.status = 'excused') AS excused_count
    FROM public.attendance a
    GROUP BY a.student_id
),

assignment_summary AS (
    SELECT
        s.id AS student_id,
        COUNT(sub.id) AS assignments_submitted,
        AVG(sub.marks_obtained) AS average_assignment_marks
    FROM public.students s
    LEFT JOIN public.assignment_submissions sub
        ON sub.student_id = s.id
    LEFT JOIN public.assignments a
        ON a.id = sub.assignment_id
       AND a.deleted_at IS NULL
    GROUP BY s.id
),

assessment_summary AS (
    SELECT
        s.id AS student_id,
        COUNT(sub.id) AS assessments_completed,
        AVG(sub.marks_obtained) AS average_assessment_marks
    FROM public.students s
    LEFT JOIN public.assessment_submissions sub
        ON sub.student_id = s.id
    LEFT JOIN public.assessments a
        ON a.id = sub.assessment_id
       AND a.deleted_at IS NULL
    GROUP BY s.id
)

SELECT
    s.id AS student_id,

    u.id AS user_id,
    u.full_name AS student_name,

    s.roll_number,
    s.admission_number,

    c.id AS course_id,
    c.name AS course_name,

    b.id AS batch_id,
    b.name AS batch_name,

    b.trainer_user_id,

    COALESCE(att.attendance_records, 0) AS attendance_records,
    COALESCE(att.present_count, 0) AS present_count,
    COALESCE(att.absent_count, 0) AS absent_count,
    COALESCE(att.late_count, 0) AS late_count,
    COALESCE(att.excused_count, 0) AS excused_count,

    COALESCE(asg.assignments_submitted, 0) AS assignments_submitted,
    ROUND(
        COALESCE(asg.average_assignment_marks, 0)::numeric,
        2
    ) AS average_assignment_marks,

    COALESCE(ass.assessments_completed, 0) AS assessments_completed,
    ROUND(
        COALESCE(ass.average_assessment_marks, 0)::numeric,
        2
    ) AS average_assessment_marks

FROM public.students s

INNER JOIN public.student_profiles sp
    ON sp.id = s.student_profile_id
   AND sp.deleted_at IS NULL

INNER JOIN public.users u
    ON u.id = sp.user_id
   AND u.deleted_at IS NULL

INNER JOIN public.courses c
    ON c.id = s.course_id
   AND c.deleted_at IS NULL

LEFT JOIN public.batches b
    ON b.id = s.current_batch_id
   AND b.deleted_at IS NULL

LEFT JOIN attendance_summary att
    ON att.student_id = s.id

LEFT JOIN assignment_summary asg
    ON asg.student_id = s.id

LEFT JOIN assessment_summary ass
    ON ass.student_id = s.id

WHERE
    s.deleted_at IS NULL

ORDER BY
    average_assessment_marks DESC,
    average_assignment_marks DESC,
    student_name;

COMMENT ON VIEW public.vw_student_performance IS
'Returns one row per student with attendance, assignment and assessment performance metrics derived from normalized LMS data.';

COMMIT;