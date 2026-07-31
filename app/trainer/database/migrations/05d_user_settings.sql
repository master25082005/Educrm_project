-- =============================================================================
-- Migration : 05d_user_settings.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Stores configurable user preferences.
--
-- IMPORTANT:
--   Authentication preferences (password, MFA, sessions, OTP, etc.)
--   are managed exclusively by Supabase Auth.
--
-- Dependencies:
--   01_extensions.sql
--   02_enums.sql
--   05a_users.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TABLE: user_settings
-- ============================================================================
--
-- Stores user-specific application preferences.
--
-- This table intentionally excludes authentication state such as:
--   - Password
--   - Password Hash
--   - MFA Status
--   - Refresh Tokens
--   - Access Tokens
--
-- Those belong exclusively to Supabase Auth.
--
-- Relationship
--
-- users (1)
--      │
--      ▼
-- user_settings (1)
--
-- ============================================================================

CREATE TABLE public.user_settings (

    --------------------------------------------------------------------------
    -- Identity
    --------------------------------------------------------------------------

    user_id UUID PRIMARY KEY,

    --------------------------------------------------------------------------
    -- Appearance
    --------------------------------------------------------------------------

    theme theme NOT NULL DEFAULT 'system',

    --------------------------------------------------------------------------
    -- Localization
    --------------------------------------------------------------------------

    timezone VARCHAR(100) NOT NULL DEFAULT 'UTC',

    language VARCHAR(10) NOT NULL DEFAULT 'en',

    --------------------------------------------------------------------------
    -- Dashboard
    --------------------------------------------------------------------------

    dashboard_preference VARCHAR(100),

    --------------------------------------------------------------------------
    -- Notification Preferences
    --------------------------------------------------------------------------

    email_notifications BOOLEAN NOT NULL DEFAULT TRUE,

    sms_notifications BOOLEAN NOT NULL DEFAULT FALSE,

    desktop_notifications BOOLEAN NOT NULL DEFAULT TRUE,

    in_app_notifications BOOLEAN NOT NULL DEFAULT TRUE,

    --------------------------------------------------------------------------
    -- Security Preferences
    --------------------------------------------------------------------------

    remember_me BOOLEAN NOT NULL DEFAULT FALSE,

    login_alerts BOOLEAN NOT NULL DEFAULT TRUE,

    auto_logout_minutes INTEGER,

    --------------------------------------------------------------------------
    -- Privacy
    --------------------------------------------------------------------------

    profile_visibility profile_visibility
        NOT NULL DEFAULT 'institution',

    contact_permission contact_permission
        NOT NULL DEFAULT 'institution_only',

    --------------------------------------------------------------------------
    -- Audit
    --------------------------------------------------------------------------

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    --------------------------------------------------------------------------
    -- Constraints
    --------------------------------------------------------------------------

    CONSTRAINT chk_user_settings_timezone
        CHECK (
            char_length(timezone) BETWEEN 1 AND 100
        ),

    CONSTRAINT chk_user_settings_language
        CHECK (
            char_length(language) BETWEEN 2 AND 10
        ),

    CONSTRAINT chk_user_settings_auto_logout
        CHECK (
            auto_logout_minutes IS NULL
            OR auto_logout_minutes IN (15, 30, 60)
        ),

    --------------------------------------------------------------------------
    -- Foreign Key
    --------------------------------------------------------------------------

    CONSTRAINT fk_user_settings_user
        FOREIGN KEY (user_id)
        REFERENCES public.users(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

);

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE public.user_settings IS
'Stores configurable user preferences including appearance, localization, notification, privacy, and application-level security preferences. Authentication state is managed by Supabase Auth.';

COMMENT ON COLUMN public.user_settings.user_id IS
'Primary key. References users.id in a one-to-one relationship.';

COMMENT ON COLUMN public.user_settings.theme IS
'Preferred application theme.';

COMMENT ON COLUMN public.user_settings.timezone IS
'IANA timezone identifier selected by the user.';

COMMENT ON COLUMN public.user_settings.language IS
'Preferred application language using an ISO language code.';

COMMENT ON COLUMN public.user_settings.dashboard_preference IS
'Preferred dashboard layout or landing page.';

COMMENT ON COLUMN public.user_settings.email_notifications IS
'Whether email notifications are enabled.';

COMMENT ON COLUMN public.user_settings.sms_notifications IS
'Whether SMS notifications are enabled.';

COMMENT ON COLUMN public.user_settings.desktop_notifications IS
'Whether browser desktop notifications are enabled.';

COMMENT ON COLUMN public.user_settings.in_app_notifications IS
'Whether in-app notifications are enabled.';

COMMENT ON COLUMN public.user_settings.remember_me IS
'User preference indicating whether the application should request a persistent session where supported.';

COMMENT ON COLUMN public.user_settings.login_alerts IS
'Whether the user wants to receive notifications about new sign-ins.';

COMMENT ON COLUMN public.user_settings.auto_logout_minutes IS
'Automatically sign out after the configured period of inactivity. NULL indicates never automatically log out.';

COMMENT ON COLUMN public.user_settings.profile_visibility IS
'Controls who can view the user profile.';

COMMENT ON COLUMN public.user_settings.contact_permission IS
'Controls who is permitted to contact the user through the application.';

COMMENT ON COLUMN public.user_settings.created_at IS
'Timestamp when the settings record was created.';

COMMENT ON COLUMN public.user_settings.updated_at IS
'Timestamp when the settings record was last updated.';

COMMIT;