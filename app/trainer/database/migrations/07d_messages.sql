-- =============================================================================
-- Migration : 07d_messages.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates messages and message attachments.
--
-- Dependencies:
--   02_enums.sql
--   05a_users.sql
--   07c_conversations.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TABLE: messages
-- ============================================================================

CREATE TABLE public.messages (

    --------------------------------------------------------------------------
    -- Identity
    --------------------------------------------------------------------------

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    --------------------------------------------------------------------------
    -- Relationships
    --------------------------------------------------------------------------

    conversation_id UUID NOT NULL,

    sender_user_id UUID NOT NULL,

    reply_to_message_id UUID,

    --------------------------------------------------------------------------
    -- Message
    --------------------------------------------------------------------------

    message_type message_type NOT NULL,

    content TEXT,

    edited_at TIMESTAMPTZ,

    --------------------------------------------------------------------------
    -- Audit
    --------------------------------------------------------------------------

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    --------------------------------------------------------------------------
    -- Foreign Keys
    --------------------------------------------------------------------------

    CONSTRAINT fk_messages_conversation
        FOREIGN KEY (conversation_id)
        REFERENCES public.conversations(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_messages_sender
        FOREIGN KEY (sender_user_id)
        REFERENCES public.users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_messages_reply
        FOREIGN KEY (reply_to_message_id)
        REFERENCES public.messages(id)
        ON UPDATE CASCADE
        ON DELETE SET NULL

);

COMMENT ON TABLE public.messages IS
'Stores messages exchanged within conversations.';

COMMENT ON COLUMN public.messages.reply_to_message_id IS
'Optional reference to the message being replied to.';

COMMENT ON COLUMN public.messages.edited_at IS
'Timestamp indicating when the message was last edited.';


-- ============================================================================
-- TABLE: message_attachments
-- ============================================================================

CREATE TABLE public.message_attachments (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    message_id UUID NOT NULL,

    file_name TEXT NOT NULL,

    file_path TEXT NOT NULL,

    mime_type VARCHAR(255),

    file_size BIGINT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_message_attachment_size
        CHECK (
            file_size IS NULL
            OR file_size >= 0
        ),

    CONSTRAINT fk_message_attachment_message
        FOREIGN KEY (message_id)
        REFERENCES public.messages(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

);

COMMENT ON TABLE public.message_attachments IS
'Metadata for message attachments stored in Supabase Storage.';

COMMIT;