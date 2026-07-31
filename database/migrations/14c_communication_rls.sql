-- =============================================================================
-- Migration : 14c_communication_rls.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Enables Row Level Security (RLS) for communication tables and creates
--   Trainer Portal policies.
--
-- Dependencies:
--   12c_rls_helper_functions.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- ENABLE RLS
-- ============================================================================

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcement_audience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notice_audience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- ANNOUNCEMENTS
-- ============================================================================

CREATE POLICY announcements_creator_access
ON public.announcements
FOR ALL
USING (
    created_by_user_id = auth.uid()
);

-- ============================================================================
-- ANNOUNCEMENT AUDIENCE
-- ============================================================================

CREATE POLICY announcement_audience_creator_access
ON public.announcement_audience
FOR SELECT
USING (
    EXISTS (
        SELECT 1
        FROM public.announcements a
        WHERE a.id = announcement_audience.announcement_id
          AND a.created_by_user_id = auth.uid()
    )
);

-- ============================================================================
-- NOTICES
-- ============================================================================

CREATE POLICY notices_creator_access
ON public.notices
FOR ALL
USING (
    created_by_user_id = auth.uid()
);

-- ============================================================================
-- NOTICE AUDIENCE
-- ============================================================================

CREATE POLICY notice_audience_creator_access
ON public.notice_audience
FOR SELECT
USING (
    EXISTS (
        SELECT 1
        FROM public.notices n
        WHERE n.id = notice_audience.notice_id
          AND n.created_by_user_id = auth.uid()
    )
);

-- ============================================================================
-- CONVERSATIONS
-- ============================================================================

CREATE POLICY conversations_member_access
ON public.conversations
FOR SELECT
USING (
    EXISTS (
        SELECT 1
        FROM public.conversation_members cm
        WHERE cm.conversation_id = conversations.id
          AND cm.user_id = auth.uid()
    )
);

-- ============================================================================
-- CONVERSATION MEMBERS
-- ============================================================================

CREATE POLICY conversation_members_own_access
ON public.conversation_members
FOR SELECT
USING (
    user_id = auth.uid()
);

-- ============================================================================
-- MESSAGES
-- ============================================================================

CREATE POLICY messages_member_access
ON public.messages
FOR SELECT
USING (
    EXISTS (
        SELECT 1
        FROM public.conversation_members cm
        WHERE cm.conversation_id = messages.conversation_id
          AND cm.user_id = auth.uid()
    )
);

CREATE POLICY messages_send
ON public.messages
FOR INSERT
WITH CHECK (
    sender_user_id = auth.uid()
    AND EXISTS (
        SELECT 1
        FROM public.conversation_members cm
        WHERE cm.conversation_id = messages.conversation_id
          AND cm.user_id = auth.uid()
    )
);

CREATE POLICY messages_update_own
ON public.messages
FOR UPDATE
USING (
    sender_user_id = auth.uid()
)
WITH CHECK (
    sender_user_id = auth.uid()
);

-- ============================================================================
-- MESSAGE ATTACHMENTS
-- ============================================================================

CREATE POLICY message_attachments_access
ON public.message_attachments
FOR SELECT
USING (
    EXISTS (
        SELECT 1
        FROM public.messages m
        JOIN public.conversation_members cm
          ON cm.conversation_id = m.conversation_id
        WHERE m.id = message_attachments.message_id
          AND cm.user_id = auth.uid()
    )
);

-- ============================================================================
-- NOTIFICATIONS
-- ============================================================================

CREATE POLICY notifications_own_access
ON public.notifications
FOR ALL
USING (
    user_id = auth.uid()
)
WITH CHECK (
    user_id = auth.uid()
);

COMMIT;