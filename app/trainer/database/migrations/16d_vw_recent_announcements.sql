-- ============================================================================
-- Migration : 16d_vw_recent_announcements.sql
-- Purpose   : Recent announcements dashboard view
-- Database  : PostgreSQL 16
-- Platform  : Supabase
--
-- Returns announcements ordered by publication date (newest first).
-- Soft-deleted announcements are excluded.
--
-- Per business requirements, no filter is applied to announcement status.
-- ============================================================================

BEGIN;

DROP VIEW IF EXISTS public.vw_recent_announcements CASCADE;

CREATE VIEW public.vw_recent_announcements AS
SELECT
    a.id                          AS announcement_id,
    a.title,
    a.content,
    a.announcement_type,
    a.status,
    a.published_at,
    a.expires_at,

    i.id                          AS institution_id,
    i.name                        AS institution_name,

    u.id                          AS created_by_user_id,
    u.full_name                   AS created_by_name,

    a.created_at,
    a.updated_at

FROM public.announcements AS a

INNER JOIN public.institutions AS i
    ON i.id = a.institution_id
   AND i.deleted_at IS NULL

INNER JOIN public.users AS u
    ON u.id = a.created_by_user_id
   AND u.deleted_at IS NULL

WHERE
    a.deleted_at IS NULL

ORDER BY
    a.published_at DESC NULLS LAST,
    a.created_at DESC;

COMMENT ON VIEW public.vw_recent_announcements IS
'Returns recent announcements ordered by published_at descending. Soft-deleted announcements are excluded. No announcement status filtering is applied.';

COMMIT;