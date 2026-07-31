-- =============================================================================
-- Migration : 05e_user_sessions.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Stores application-level session metadata for connected devices,
--   audit history, and session management.
--
-- Authentication remains the responsibility of Supabase Auth.
--
-- Dependencies:
--   01_extensions.sql
--   02_enums.sql
--   05a_users.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TABLE: user_sessions
-- ============================================================================
--
-- Stores application-level session metadata.
--
-- This table intentionally DOES NOT store:
--
-- • Passwords
-- • Password hashes
-- • Access tokens
-- • Refresh tokens
-- • JWTs
-- • OTP information
-- • MFA state
--
-- Those remain exclusively inside Supabase Auth.
--
-- Relationship
--
-- users (1)
--      │
--      ▼
-- user_sessions (N)
--
-- ============================================================================

CREATE TABLE public.user_sessions (

    --------------------------------------------------------------------------
    -- Identity
    --------------------------------------------------------------------------

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL,

    auth_session_id UUID,

    --------------------------------------------------------------------------
    -- Device Information
    --------------------------------------------------------------------------

    device_type device_type NOT NULL,

    device_name VARCHAR(100),

    browser VARCHAR(100),

    operating_system VARCHAR(100),

    ip_address INET,

    location VARCHAR(255),

    --------------------------------------------------------------------------
    -- Session State
    --------------------------------------------------------------------------

    is_revoked BOOLEAN NOT NULL DEFAULT FALSE,

    last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    expires_at TIMESTAMPTZ,

    --------------------------------------------------------------------------
    -- Extensible Metadata
    --------------------------------------------------------------------------

    device_metadata JSONB,

    --------------------------------------------------------------------------
    -- Audit
    --------------------------------------------------------------------------

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    --------------------------------------------------------------------------
    -- Constraints
    --------------------------------------------------------------------------

    CONSTRAINT chk_user_sessions_last_active
        CHECK (
            last_active_at >= created_at
        ),

    CONSTRAINT chk_user_sessions_expiry
        CHECK (
            expires_at IS NULL
            OR expires_at > last_active_at
        ),

    --------------------------------------------------------------------------
    -- Foreign Keys
    --------------------------------------------------------------------------

    CONSTRAINT fk_user_sessions_user
        FOREIGN KEY (user_id)
        REFERENCES public.users(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

);

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE public.user_sessions IS
'Stores application-level session metadata for connected devices and session history. Authentication is managed by Supabase Auth.';

COMMENT ON COLUMN public.user_sessions.id IS
'Primary key for the session record.';

COMMENT ON COLUMN public.user_sessions.user_id IS
'References the owning application user.';

COMMENT ON COLUMN public.user_sessions.auth_session_id IS
'Optional identifier of the associated Supabase authentication session when available.';

COMMENT ON COLUMN public.user_sessions.device_type IS
'Type of client device used for the session.';

COMMENT ON COLUMN public.user_sessions.device_name IS
'Friendly device name displayed to the user.';

COMMENT ON COLUMN public.user_sessions.browser IS
'Browser used to access the application.';

COMMENT ON COLUMN public.user_sessions.operating_system IS
'Operating system of the client device.';

COMMENT ON COLUMN public.user_sessions.ip_address IS
'Client IP address associated with the session.';

COMMENT ON COLUMN public.user_sessions.location IS
'Approximate geographic location associated with the client IP address.';

COMMENT ON COLUMN public.user_sessions.is_revoked IS
'Indicates whether the application session has been revoked.';

COMMENT ON COLUMN public.user_sessions.last_active_at IS
'Timestamp of the most recent activity recorded for this session.';

COMMENT ON COLUMN public.user_sessions.expires_at IS
'Optional application-level expiration timestamp for the session.';

COMMENT ON COLUMN public.user_sessions.device_metadata IS
'Additional device information stored as JSONB (browser version, OS version, screen resolution, etc.).';

COMMENT ON COLUMN public.user_sessions.created_at IS
'Timestamp when the session record was created.';

COMMENT ON COLUMN public.user_sessions.updated_at IS
'Timestamp when the session record was last updated.';

COMMIT;