-- Migration: Add country column to public.enquiries table
ALTER TABLE public.enquiries ADD COLUMN IF NOT EXISTS country VARCHAR(50);
