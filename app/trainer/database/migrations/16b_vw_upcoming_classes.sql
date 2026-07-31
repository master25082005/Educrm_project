-- ============================================================================
-- Migration : 16b_vw_upcoming_classes.sql
-- Purpose   : Upcoming classes dashboard view
-- Database  : PostgreSQL 16
-- Platform  : Supabase
--
-- Returns all future classes together with trainer, batch and course
-- information. Uses the physical schema column "mode" and exposes it
-- as the business-facing alias "class_mode".
--
-- Soft-deleted records are excluded where applicable.
-- ============================================================================

BEGIN;

DROP VIEW IF EXISTS public.vw_upcoming_classes CASCADE;

CREATE VIEW public.vw_upcoming_classes AS
SELECT
    c.id                         AS class_id,
    c.sequence_number,
    c.title                      AS class_title,
    c.description,
    c.starts_at,
    c.ends_at,
    c.mode                       AS class_mode,
    c.status,

    b.id                         AS batch_id,
    b.name                       AS batch_name,
    b.code                       AS batch_code,

    crs.id                       AS course_id,
    crs.name                     AS course_name,
    crs.code                     AS course_code,

    u.id                         AS trainer_user_id,
    u.full_name                  AS trainer_name

FROM public.classes AS c

INNER JOIN public.batches AS b
    ON b.id = c.batch_id
   AND b.deleted_at IS NULL

INNER JOIN public.courses AS crs
    ON crs.id = b.course_id
   AND crs.deleted_at IS NULL

INNER JOIN public.users AS u
    ON u.id = b.trainer_user_id
   AND u.deleted_at IS NULL

INNER JOIN public.trainer_profiles AS tp
    ON tp.user_id = u.id

WHERE
    c.deleted_at IS NULL
    AND c.starts_at > NOW()

ORDER BY
    c.starts_at ASC,
    crs.name,
    b.name,
    c.sequence_number;

COMMENT ON VIEW public.vw_upcoming_classes IS
'Returns all future classes together with trainer, batch, course, class schedule, mode (aliased as class_mode), and current class status. Soft-deleted records are excluded.';

COMMIT;