-- Migration: 2026091104_student_assignment_upload.sql
-- Description: Creates student_assignment_submissions table for student assignment uploads
-- and sets up RLS policies and storage bucket configurations.

-- 1. Create student_assignment_submissions table
CREATE TABLE IF NOT EXISTS public.student_assignment_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  student_id VARCHAR(100) NOT NULL,
  institute_id INTEGER REFERENCES public.institutes(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  remarks TEXT,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  status VARCHAR(50) DEFAULT 'Submitted',
  score VARCHAR(50),
  grade VARCHAR(50),
  feedback TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_assignment_student UNIQUE (assignment_id, student_id)
);

-- 2. Create indexes
CREATE INDEX IF NOT EXISTS idx_sub_assignment_id ON public.student_assignment_submissions(assignment_id);
CREATE INDEX IF NOT EXISTS idx_sub_student_id ON public.student_assignment_submissions(student_id);
CREATE INDEX IF NOT EXISTS idx_sub_institute_id ON public.student_assignment_submissions(institute_id);

-- 3. Enable RLS
ALTER TABLE public.student_assignment_submissions ENABLE ROW LEVEL SECURITY;

-- 4. Policies for RLS
DROP POLICY IF EXISTS "Allow read assignment submissions" ON public.student_assignment_submissions;
CREATE POLICY "Allow read assignment submissions"
  ON public.student_assignment_submissions FOR SELECT
  TO authenticated, anon
  USING (true);

DROP POLICY IF EXISTS "Allow insert assignment submissions" ON public.student_assignment_submissions;
CREATE POLICY "Allow insert assignment submissions"
  ON public.student_assignment_submissions FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow update assignment submissions" ON public.student_assignment_submissions;
CREATE POLICY "Allow update assignment submissions"
  ON public.student_assignment_submissions FOR UPDATE
  TO authenticated, anon
  USING (true);

GRANT ALL ON TABLE public.student_assignment_submissions TO authenticated, service_role, anon;

-- 5. Storage Bucket setup for assignment-submissions
INSERT INTO storage.buckets (id, name, public)
VALUES ('assignment-submissions', 'assignment-submissions', true)
ON CONFLICT (id) DO UPDATE SET public = true;
