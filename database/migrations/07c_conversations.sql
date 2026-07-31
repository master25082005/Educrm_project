-- =============================================================================
-- Migration : 07c_conversations.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates conversations and conversation members.
--
-- Dependencies:
--   02_enums.sql
--   05a_users.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TABLE: conversations
-- ============================================================================

CREATE TABLE public.conversations (

    --------------------------------------------------------------------------
    -- Identity
    --------------------------------------------------------------------------

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    --------------------------------------------------------------------------
    -- Conversation
    --------------------------------------------------------------------------

    conversation_type conversation_type NOT NULL,

    title VARCHAR(200),

    description TEXT,

    created_by_user_id UUID NOT NULL,

    --------------------------------------------------------------------------
    -- Audit
    --------------------------------------------------------------------------

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    --------------------------------------------------------------------------
    -- Foreign Keys
    --------------------------------------------------------------------------

    CONSTRAINT fk_conversations_created_by
        FOREIGN KEY (created_by_user_id)
        REFERENCES public.users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

);

COMMENT ON TABLE public.conversations IS
'Represents one-to-one and group conversations within the LMS.';

COMMENT ON COLUMN public.conversations.conversation_type IS
'Defines whether the conversation is direct or group-based.';

COMMENT ON COLUMN public.conversations.created_by_user_id IS
'User who created the conversation.';

-- ============================================================================
-- TABLE: conversation_members
-- ============================================================================

CREATE TABLE public.conversation_members (

    --------------------------------------------------------------------------
    -- Identity
    --------------------------------------------------------------------------

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    --------------------------------------------------------------------------
    -- Relationships
    --------------------------------------------------------------------------

    conversation_id UUID NOT NULL,

    user_id UUID NOT NULL,

    --------------------------------------------------------------------------
    -- Membership
    --------------------------------------------------------------------------

    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    left_at TIMESTAMPTZ,

    is_muted BOOLEAN NOT NULL DEFAULT FALSE,

    --------------------------------------------------------------------------
    -- Audit
    --------------------------------------------------------------------------

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    --------------------------------------------------------------------------
    -- Constraints
    --------------------------------------------------------------------------

    CONSTRAINT chk_conversation_membership
        CHECK (
            left_at IS NULL
            OR left_at >= joined_at
        ),

    --------------------------------------------------------------------------
    -- Foreign Keys
    --------------------------------------------------------------------------

    CONSTRAINT fk_conversation_members_conversation
        FOREIGN KEY (conversation_id)
        REFERENCES public.conversations(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_conversation_members_user
        FOREIGN KEY (user_id)
        REFERENCES public.users(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

);

COMMENT ON TABLE public.conversation_members IS
'Stores conversation membership for users.';

COMMENT ON COLUMN public.conversation_members.conversation_id IS
'Conversation to which the user belongs.';

COMMENT ON COLUMN public.conversation_members.user_id IS
'Conversation participant.';

COMMENT ON COLUMN public.conversation_members.joined_at IS
'Timestamp when the user joined the conversation.';

COMMENT ON COLUMN public.conversation_members.left_at IS
'Timestamp when the user left the conversation.';

COMMENT ON COLUMN public.conversation_members.is_muted IS
'Indicates whether notifications are muted for this conversation.';

COMMIT;