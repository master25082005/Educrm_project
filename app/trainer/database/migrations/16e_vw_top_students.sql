-- ============================================================================
-- Migration : 16e_vw_top_students.sql
-- Purpose   : Top students dashboard view
-- Database  : PostgreSQL 16
-- Platform  : Supabase
--
-- Returns one row per student ranked by average assessment marks.
--
-- Soft-deleted records are excluded where applicable.
-- ============================================================================

BEGIN;

DROP VIEW IF EXISTS public.vw_top_students CASCADE;

CREATE VIEW public.vw_top_students AS
WITH student_assessment_summary AS (
    SELECT
        asub.student_id,
        COUNT(asub.id) AS assessments_completed,
        AVG(asub.marks_obtained) AS average_marks
    FROM public.assessment_submissions AS asub
    INNER JOIN public.assessments AS a
        ON a.id = asub.assessment_id
       AND a.deleted_at IS NULL
    GROUP BY
        asub.student_id
)

SELECT
    b.trainer_user_id,

    s.id AS student_id,

    u.full_name AS student_name,

    s.roll_number,

    c.id AS course_id,
    c.name AS course_name,

    b.id AS batch_id,
    b.name AS batch_name,

    COALESCE(sas.assessments_completed, 0) AS assessments_completed,

    ROUND(
        COALESCE(sas.average_marks, 0)::numeric,
        2
    ) AS average_marks

FROM public.students AS s

INNER JOIN public.student_profiles AS sp
    ON sp.id = s.student_profile_id
   AND sp.deleted_at IS NULL

INNER JOIN public.users AS u
    ON u.id = sp.user_id
   AND u.deleted_at IS NULL

INNER JOIN public.courses AS c
    ON c.id = s.course_id
   AND c.deleted_at IS NULL

LEFT JOIN public.batches AS b
    ON b.id = s.current_batch_id
   AND b.deleted_at IS NULL

LEFT JOIN student_assessment_summary AS sas
    ON sas.student_id = s.id

WHERE
    s.deleted_at IS NULL

ORDER BY
    average_marks DESC,
    assessments_completed DESC,
    u.full_name ASC;

COMMENT ON VIEW public.vw_top_students IS
'Returns one row per student ranked by average assessment marks, including trainer, course, batch, roll number, completed assessments and average marks. Soft-deleted records are excluded.';

COMMIT;