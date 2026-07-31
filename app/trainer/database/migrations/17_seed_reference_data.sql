-- ============================================================================
-- Migration : 17_seed_reference_data.sql
-- Purpose   : Seed reference/master data for a fresh deployment.
-- Database  : PostgreSQL 16
-- Platform  : Supabase
--
-- This migration is idempotent.
--
-- Seeds:
--   • Roles (only if missing)
--   • Sample Institution
--   • Sample Departments
--   • Sample Courses
--
-- Does NOT seed:
--   • Users
--   • Trainers
--   • Students
--   • Batches
--   • Attendance
--   • Assignments
--   • Assessments
--   • Messages
--   • Notifications
-- ============================================================================

BEGIN;

-- ============================================================================
-- ROLES
-- ============================================================================

INSERT INTO public.roles (
    name,
    display_name,
    description,
    is_system,
    display_order
)
SELECT
    'super_admin'::role_name,
    'Super Administrator',
    'System administrator with unrestricted access.',
    TRUE,
    1
WHERE NOT EXISTS (
    SELECT 1
    FROM public.roles
    WHERE name = 'super_admin'::role_name
);

INSERT INTO public.roles (
    name,
    display_name,
    description,
    is_system,
    display_order
)
SELECT
    'institute_admin'::role_name,
    'Institute Administrator',
    'Institute administrator with full institute-level access.',
    TRUE,
    2
WHERE NOT EXISTS (
    SELECT 1
    FROM public.roles
    WHERE name = 'institute_admin'::role_name
);

INSERT INTO public.roles (
    name,
    display_name,
    description,
    is_system,
    display_order
)
SELECT
    'trainer'::role_name,
    'Trainer',
    'Academic trainer.',
    TRUE,
    3
WHERE NOT EXISTS (
    SELECT 1
    FROM public.roles
    WHERE name = 'trainer'::role_name
);

INSERT INTO public.roles (
    name,
    display_name,
    description,
    is_system,
    display_order
)
SELECT
    'student'::role_name,
    'Student',
    'Student user.',
    TRUE,
    4
WHERE NOT EXISTS (
    SELECT 1
    FROM public.roles
    WHERE name = 'student'::role_name
);

-- ============================================================================
-- SAMPLE INSTITUTION
-- ============================================================================

INSERT INTO public.institutions (
    name,
    code,
    email,
    phone,
    website,
    address_line_1,
    city,
    state,
    postal_code,
    country,
    is_active
)
SELECT
    'Sample Educational Institute',
    'SEI',
    'info@sample.edu',
    '+1-000-000-0000',
    'https://sample.edu',
    '123 Education Street',
    'Sample City',
    'Sample State',
    '000000',
    'Sample Country',
    TRUE
WHERE NOT EXISTS (
    SELECT 1
    FROM public.institutions
    WHERE code = 'SEI'
);

-- ============================================================================
-- SAMPLE DEPARTMENTS
-- ============================================================================

INSERT INTO public.departments (
    institution_id,
    name,
    code,
    description,
    display_order,
    is_active
)
SELECT
    i.id,
    d.name,
    d.code,
    d.description,
    d.display_order,
    TRUE
FROM public.institutions i
CROSS JOIN (
    VALUES
        ('Computer Science',      'CSE', 'Computer Science Department',      1),
        ('Business Administration','BUS', 'Business Administration Department',2),
        ('Mathematics',           'MTH', 'Mathematics Department',           3),
        ('Languages',             'LAN', 'Languages Department',             4)
) AS d(name, code, description, display_order)
WHERE i.code = 'SEI'
AND NOT EXISTS (
    SELECT 1
    FROM public.departments x
    WHERE x.institution_id = i.id
      AND x.code = d.code
);

-- ============================================================================
-- SAMPLE COURSES
-- ============================================================================

INSERT INTO public.courses (
    institution_id,
    name,
    code,
    description,
    duration_hours,
    is_active
)
SELECT
    i.id,
    c.name,
    c.code,
    c.description,
    c.duration_hours,
    TRUE
FROM public.institutions i
CROSS JOIN (
    VALUES
        (
            'Full Stack Web Development',
            'FSWD',
            'Comprehensive full stack web development program.',
            240
        ),
        (
            'Data Science',
            'DS',
            'Data Science and Machine Learning.',
            300
        ),
        (
            'Python Programming',
            'PYTHON',
            'Python programming from beginner to advanced.',
            120
        ),
        (
            'Database Design',
            'DBMS',
            'Relational database design and SQL.',
            100
        )
) AS c(name, code, description, duration_hours)
WHERE i.code = 'SEI'
AND NOT EXISTS (
    SELECT 1
    FROM public.courses x
    WHERE x.institution_id = i.id
      AND x.code = c.code
);

COMMIT;