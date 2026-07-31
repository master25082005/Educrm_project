-- =============================================================================
-- Migration : 06i_materials.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Stores learning materials associated with classes.
--
-- Dependencies:
--   02_enums.sql
--   06d_classes.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TABLE: materials
-- ============================================================================
--
-- Stores metadata for learning materials.
--
-- Actual files are stored in Supabase Storage.
--
-- One class can contain multiple learning resources.
--
-- ============================================================================

CREATE TABLE public.materials (

    --------------------------------------------------------------------------
    -- Identity
    --------------------------------------------------------------------------

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    --------------------------------------------------------------------------
    -- Relationships
    --------------------------------------------------------------------------

    class_id UUID NOT NULL,

    --------------------------------------------------------------------------
    -- Material Information
    --------------------------------------------------------------------------

    title VARCHAR(200) NOT NULL,

    description TEXT,

    material_type material_type NOT NULL,

    --------------------------------------------------------------------------
    -- File Metadata
    --------------------------------------------------------------------------

    file_name TEXT,

    file_path TEXT,

    mime_type VARCHAR(255),

    file_size BIGINT,

    --------------------------------------------------------------------------
    -- External Resource
    --------------------------------------------------------------------------

    external_url TEXT,

    --------------------------------------------------------------------------
    -- Publishing
    --------------------------------------------------------------------------

    is_downloadable BOOLEAN NOT NULL DEFAULT TRUE,

    --------------------------------------------------------------------------
    -- Audit
    --------------------------------------------------------------------------

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    --------------------------------------------------------------------------
    -- Constraints
    --------------------------------------------------------------------------

    CONSTRAINT chk_material_file_size
        CHECK (
            file_size IS NULL
            OR file_size >= 0
        ),

    CONSTRAINT chk_material_source
        CHECK (
            file_path IS NOT NULL
            OR external_url IS NOT NULL
        ),

    --------------------------------------------------------------------------
    -- Foreign Keys
    --------------------------------------------------------------------------

    CONSTRAINT fk_materials_class
        FOREIGN KEY (class_id)
        REFERENCES public.classes(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

);

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE public.materials IS
'Stores learning materials associated with a class. File content is stored in Supabase Storage; this table stores only metadata.';

COMMENT ON COLUMN public.materials.id IS
'Primary key for the learning material.';

COMMENT ON COLUMN public.materials.class_id IS
'Class to which the learning material belongs.';

COMMENT ON COLUMN public.materials.title IS
'Title of the learning material.';

COMMENT ON COLUMN public.materials.description IS
'Detailed description of the learning material.';

COMMENT ON COLUMN public.materials.material_type IS
'Type of learning material.';

COMMENT ON COLUMN public.materials.file_name IS
'Original uploaded file name.';

COMMENT ON COLUMN public.materials.file_path IS
'Path of the file in the Supabase Storage bucket.';

COMMENT ON COLUMN public.materials.mime_type IS
'MIME type of the uploaded file.';

COMMENT ON COLUMN public.materials.file_size IS
'File size in bytes.';

COMMENT ON COLUMN public.materials.external_url IS
'Optional external resource URL (YouTube, GitHub, documentation, etc.).';

COMMENT ON COLUMN public.materials.is_downloadable IS
'Indicates whether students are allowed to download the material.';

COMMENT ON COLUMN public.materials.created_at IS
'Timestamp when the material record was created.';

COMMENT ON COLUMN public.materials.updated_at IS
'Timestamp when the material record was last updated.';

COMMENT ON COLUMN public.materials.deleted_at IS
'Soft delete timestamp.';

COMMIT;