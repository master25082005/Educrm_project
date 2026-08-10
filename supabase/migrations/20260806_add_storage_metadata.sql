-- Migration: Add storage metadata columns to study_materials
-- Reason: To decouple public URLs and dynamically generate signed/public URLs from buckets.

ALTER TABLE "public"."study_materials"
ADD COLUMN IF NOT EXISTS "bucket" VARCHAR(255) DEFAULT 'materials',
ADD COLUMN IF NOT EXISTS "path" TEXT,
ADD COLUMN IF NOT EXISTS "file_name" VARCHAR(255),
ADD COLUMN IF NOT EXISTS "mime_type" VARCHAR(100),
ADD COLUMN IF NOT EXISTS "size" BIGINT;
