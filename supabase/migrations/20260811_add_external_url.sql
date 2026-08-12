-- Migration: Add external_url and is_downloadable columns to study_materials

ALTER TABLE "public"."study_materials"
ADD COLUMN IF NOT EXISTS "external_url" TEXT,
ADD COLUMN IF NOT EXISTS "is_downloadable" BOOLEAN DEFAULT TRUE;
