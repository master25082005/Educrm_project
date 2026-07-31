-- ============================================================================
-- Migration : 16c_vw_attendance_summary.sql
-- Purpose   : Trainer attendance summary dashboard view
-- Database  : PostgreSQL 16
-- Platform  : Supabase
--
-- Returns one row per trainer with aggregated attendance statistics
-- computed from normalized attendance records.
--
-- Soft-deleted records are excluded where applicable.
-- ============================================================================

BEGIN;

DROP VIEW IF EXISTS public.vw_attendance_summary CASCADE;

CREATE VIEW public.vw_attendance_summary AS
SELECT
    u.id AS trainer_user_id,
    u.full_name AS trainer_name,

    COUNT(a.id) FILTER (WHERE a.status = 'present') AS present,
    COUNT(a.id) FILTER (WHERE a.status = 'absent') AS absent,
    COUNT(a.id) FILTER (WHERE a.status = 'late') AS late,
    COUNT(a.id) FILTER (WHERE a.status = 'excused') AS excused,

    COUNT(a.id) AS total_attendance_records

FROM public.users AS u

INNER JOIN public.trainer_profiles AS tp
    ON tp.user_id = u.id

LEFT JOIN public.batches AS b
    ON b.trainer_user_id = u.id
   AND b.deleted_at IS NULL

LEFT JOIN public.classes AS c
    ON c.batch_id = b.id
   AND c.deleted_at IS NULL

LEFT JOIN public.attendance AS a
    ON a.class_id = c.id

WHERE
    u.deleted_at IS NULL

GROUP BY
    u.id,
    u.full_name

ORDER BY
    u.full_name;

COMMENT ON VIEW public.vw_attendance_summary IS
'Returns one row per trainer summarizing attendance records, including present, absent, late, excused, and total attendance counts derived from normalized attendance data.';

COMMIT;