-- =========================================================================
-- EduCRM Complete System Schema Setup & Seed Data Script
-- Run this in your Supabase SQL Editor to initialize all 49 tables,
-- self-referential user hierarchy foreign keys, constraints, and indexes.
-- =========================================================================

-- Drop existing tables to ensure a clean setup (with CASCADE)
DROP TABLE IF EXISTS public.system_logs CASCADE;
DROP TABLE IF EXISTS public.saved_reports CASCADE;
DROP TABLE IF EXISTS public.transactions CASCADE;
DROP TABLE IF EXISTS public.subscriptions CASCADE;
DROP TABLE IF EXISTS public.user_presence CASCADE;
DROP TABLE IF EXISTS public.typing_status CASCADE;
DROP TABLE IF EXISTS public.message_status CASCADE;
DROP TABLE IF EXISTS public.messages CASCADE;
DROP TABLE IF EXISTS public.conversation_members CASCADE;
DROP TABLE IF EXISTS public.conversations CASCADE;
DROP TABLE IF EXISTS public.whatsapp_chats CASCADE;
DROP TABLE IF EXISTS public.chats CASCADE;
DROP TABLE IF EXISTS public.journal_entries CASCADE;
DROP TABLE IF EXISTS public.refunds CASCADE;
DROP TABLE IF EXISTS public.adjustments CASCADE;
DROP TABLE IF EXISTS public.cash_transactions CASCADE;
DROP TABLE IF EXISTS public.expenses CASCADE;
DROP TABLE IF EXISTS public.fee_collections CASCADE;
DROP TABLE IF EXISTS public.fee_invoices CASCADE;
DROP TABLE IF EXISTS public.invoices CASCADE;
DROP TABLE IF EXISTS public.bank_accounts CASCADE;
DROP TABLE IF EXISTS public.support_tickets CASCADE;
DROP TABLE IF EXISTS public.feedback CASCADE;
DROP TABLE IF EXISTS public.study_materials CASCADE;
DROP TABLE IF EXISTS public.placements CASCADE;
DROP TABLE IF EXISTS public.certificates CASCADE;
DROP TABLE IF EXISTS public.attendance_records CASCADE;
DROP TABLE IF EXISTS public.assignments CASCADE;
DROP TABLE IF EXISTS public.enrolled_courses CASCADE;
DROP TABLE IF EXISTS public.batches CASCADE;
DROP TABLE IF EXISTS public.students CASCADE;
DROP TABLE IF EXISTS public.script_templates CASCADE;
DROP TABLE IF EXISTS public.enquiries CASCADE;
DROP TABLE IF EXISTS public.calls CASCADE;
DROP TABLE IF EXISTS public.follow_ups CASCADE;
DROP TABLE IF EXISTS public.leads CASCADE;
DROP TABLE IF EXISTS public.telecallers CASCADE;
DROP TABLE IF EXISTS public.counsellors CASCADE;
DROP TABLE IF EXISTS public.role_permissions CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.institutes CASCADE;
DROP TABLE IF EXISTS public.staff CASCADE;
DROP TABLE IF EXISTS public.admissions CASCADE;
DROP TABLE IF EXISTS public.internships CASCADE;
DROP TABLE IF EXISTS public.activities CASCADE;
DROP TABLE IF EXISTS public.tasks CASCADE;
DROP TABLE IF EXISTS public.admission_settings CASCADE;

-- =========================================================================
-- SECTION 1: CORE TENANTS & BASE CONSTRUCTIONS
-- =========================================================================

-- 1. Institutes Table (SaaS Tenant List)
CREATE TABLE public.institutes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(100) UNIQUE NOT NULL,
    contact_person VARCHAR(255),
    plan_name VARCHAR(100) DEFAULT 'Standard',
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20),
    status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Pending', 'Suspended', 'Trial')),
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Users Table (Core Auth Synced Accounts with Hierarchical Self-References)
CREATE TABLE public.users (
    id VARCHAR(50) PRIMARY KEY, -- Syncs with Supabase auth.users.id
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(50) DEFAULT 'Counsellor' CHECK (
        role IN (
            'Super Admin', 
            'Institute Owner', 
            'Institute Admin', 
            'Branch Manager', 
            'Accountant', 
            'Admission Manager', 
            'Trainer', 
            'Telecaller', 
            'Student'
        )
    ),
    department VARCHAR(50) DEFAULT 'Admissions',
    status VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Out of Office')),
    last_login VARCHAR(50) DEFAULT 'Never',
    avatar TEXT,
    date_of_joining VARCHAR(50),
    campus VARCHAR(50) DEFAULT 'Main Campus',
    access_level VARCHAR(50) DEFAULT 'Custom Access',
    program_access VARCHAR(100) DEFAULT 'All Programs',
    last_seen TIMESTAMPTZ DEFAULT NOW(),
    
    -- Hierarchical Self-References
    created_by_id VARCHAR(50) REFERENCES public.users(id) ON DELETE SET NULL,
    reporting_to_id VARCHAR(50) REFERENCES public.users(id) ON DELETE SET NULL,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Role Permissions Table
CREATE TABLE public.role_permissions (
    id SERIAL PRIMARY KEY,
    role VARCHAR(50) NOT NULL UNIQUE,
    leads BOOLEAN DEFAULT FALSE,
    enquiries BOOLEAN DEFAULT FALSE,
    follow_ups BOOLEAN DEFAULT FALSE,
    admissions BOOLEAN DEFAULT FALSE,
    telecallers BOOLEAN DEFAULT FALSE,
    users BOOLEAN DEFAULT FALSE,
    settings BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =========================================================================
-- SECTION 2: ADMISSIONS & PROSPECT MARKETING
-- =========================================================================

-- 4. Counsellors Table (Metric Tracking)
CREATE TABLE public.counsellors (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    leads INTEGER DEFAULT 0,
    enquiries INTEGER DEFAULT 0,
    applications INTEGER DEFAULT 0,
    admissions INTEGER DEFAULT 0,
    rate VARCHAR(10) DEFAULT '0.00%',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Telecallers Table
CREATE TABLE public.telecallers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(100),
    avatar VARCHAR(255),
    zone VARCHAR(50) DEFAULT 'North Zone',
    team VARCHAR(50) DEFAULT 'Team A',
    calls_this_week INTEGER DEFAULT 0,
    connected_calls INTEGER DEFAULT 0,
    connected_rate NUMERIC(5,2) DEFAULT 0.00,
    leads INTEGER DEFAULT 0,
    conversion_rate NUMERIC(5,2) DEFAULT 0.00,
    status VARCHAR(20) DEFAULT 'Active',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Leads Table
CREATE TABLE public.leads (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    course VARCHAR(100),
    source VARCHAR(50),
    status VARCHAR(50) DEFAULT 'New Leads' CHECK (status IN ('New Leads', 'Contacted', 'Interested', 'Not interested', 'Follow up', 'Converted')),
    counsellor VARCHAR(100) DEFAULT 'Neha Sharma',
    dob VARCHAR(50),
    gender VARCHAR(20),
    alt_phone VARCHAR(20),
    address TEXT,
    city VARCHAR(50),
    state VARCHAR(50),
    country VARCHAR(50),
    pincode VARCHAR(20),
    batch VARCHAR(50),
    score VARCHAR(20),
    hear_about_us VARCHAR(100),
    preferred_contact_time VARCHAR(50),
    next_follow_up_date VARCHAR(50),
    notes TEXT,
    last_contact VARCHAR(50) DEFAULT 'Just now',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Follow Ups Table
CREATE TABLE public.follow_ups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id INTEGER REFERENCES public.leads(id) ON DELETE SET NULL,
    scheduled_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '1 day'),
    type VARCHAR(50) DEFAULT 'Call' CHECK (type IN ('Call', 'WhatsApp', 'Email', 'Meeting')),
    status VARCHAR(30) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Upcoming', 'Completed', 'Overdue')),
    remarks TEXT,
    assigned_to VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Calls Table
CREATE TABLE public.calls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id INTEGER REFERENCES public.leads(id) ON DELETE SET NULL,
    type VARCHAR(30) DEFAULT 'Outgoing' CHECK (type IN ('Outgoing', 'Incoming')),
    outcome VARCHAR(50) DEFAULT 'Ringing' CHECK (outcome IN ('Answered', 'Missed', 'No Answer', 'Ringing', 'Ringing / No Ans')),
    duration VARCHAR(20),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Enquiries Table
CREATE TABLE public.enquiries (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    course VARCHAR(100),
    source VARCHAR(50),
    enquiry_date DATE DEFAULT CURRENT_DATE,
    counsellor VARCHAR(100),
    status VARCHAR(50) DEFAULT 'New',
    priority VARCHAR(20) DEFAULT 'Medium' CHECK (priority IN ('High', 'Medium', 'Low')),
    dob VARCHAR(50),
    gender VARCHAR(20),
    alt_phone VARCHAR(20),
    address TEXT,
    city VARCHAR(50),
    state VARCHAR(50),
    pincode VARCHAR(20),
    batch VARCHAR(50),
    admission_year VARCHAR(20) DEFAULT '2025-26',
    study_mode VARCHAR(50),
    sub_source VARCHAR(50),
    campaign VARCHAR(100),
    referred_by VARCHAR(100),
    follow_up_date VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Script Templates Table
CREATE TABLE public.script_templates (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    type VARCHAR(100) CHECK (type IN ('Call Script', 'Message Template')),
    category VARCHAR(100),
    lang VARCHAR(50) DEFAULT 'English',
    status VARCHAR(50) DEFAULT 'Active',
    usage_count INTEGER DEFAULT 0,
    opening TEXT,
    body TEXT,
    closing TEXT,
    duration VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =========================================================================
-- SECTION 3: ACADEMICS & STUDENT REGISTRATION
-- =========================================================================

-- 11. Students Table (Enrolled/Confirmed)
CREATE TABLE public.students (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE, -- E.g. ENR-2025-0842
    course VARCHAR(100),
    batch VARCHAR(50),
    status VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Suspended')),
    phone VARCHAR(20),
    avatar_url TEXT,
    fees_progress VARCHAR(100) DEFAULT 'Fully Paid',
    admission_date VARCHAR(50),
    email VARCHAR(100) UNIQUE,
    dob VARCHAR(50),
    gender VARCHAR(20),
    city VARCHAR(50),
    pincode VARCHAR(20),
    state VARCHAR(50),
    country VARCHAR(50),
    address TEXT,
    referral_source VARCHAR(100),
    contact_time VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Batches Table
CREATE TABLE public.batches (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    status VARCHAR(50) DEFAULT 'Active',
    schedule_days VARCHAR(100),
    schedule_time VARCHAR(100),
    duration VARCHAR(50),
    date_range VARCHAR(100),
    instructor_name VARCHAR(100),
    theme VARCHAR(50) DEFAULT 'indigo',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. Enrolled Courses Table (Junction Student <-> Batches)
CREATE TABLE public.enrolled_courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id VARCHAR(50) REFERENCES public.students(username) ON DELETE CASCADE,
    course_id VARCHAR(50),
    batch_id VARCHAR(50) REFERENCES public.batches(id) ON DELETE SET NULL,
    progress_percent INTEGER DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
    modules_completed INTEGER DEFAULT 0,
    total_modules INTEGER DEFAULT 10,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. Attendance Records Table
CREATE TABLE public.attendance_records (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(50) REFERENCES public.students(username) ON DELETE CASCADE,
    date DATE NOT NULL,
    day VARCHAR(20),
    course VARCHAR(100),
    batch VARCHAR(50),
    time VARCHAR(50),
    status VARCHAR(20) CHECK (status IN ('Present', 'Absent', 'Late')),
    remarks TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. Assignments Table
CREATE TABLE public.assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id VARCHAR(50) REFERENCES public.students(username) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Submitted', 'Graded')),
    due_date VARCHAR(50),
    due_time VARCHAR(50),
    score VARCHAR(20) DEFAULT '-',
    max_score VARCHAR(20) DEFAULT '100',
    theme VARCHAR(50) DEFAULT 'indigo',
    type VARCHAR(50),
    course VARCHAR(100),
    batch VARCHAR(100),
    submitted_at TIMESTAMPTZ,
    grade VARCHAR(10),
    feedback TEXT,
    max_marks INTEGER DEFAULT 100,
    obtained_marks INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 16. Certificates Table
CREATE TABLE public.certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id VARCHAR(50) REFERENCES public.students(username) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    issuer VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    issued_date VARCHAR(50),
    credential_id VARCHAR(100),
    status VARCHAR(50) DEFAULT 'In Progress',
    logo_text VARCHAR(20),
    logo_bg VARCHAR(100),
    logo_color VARCHAR(50) DEFAULT 'font-extrabold',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 17. Placements Table
CREATE TABLE public.placements (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(50) REFERENCES public.students(username) ON DELETE CASCADE,
    company VARCHAR(100) NOT NULL,
    role VARCHAR(100),
    status VARCHAR(50) CHECK (status IN ('Applied', 'Shortlisted', 'Interview', 'Offered', 'Rejected')),
    location VARCHAR(150),
    applied_date VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 18. Study Materials Table
CREATE TABLE public.study_materials (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    subject VARCHAR(255),
    course VARCHAR(255),
    batch VARCHAR(100),
    type VARCHAR(20) CHECK (type IN ('PDF', 'PPT', 'Video', 'DOC', 'ZIP')),
    uploaded_by VARCHAR(100),
    upload_date VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 19. Feedback Table
CREATE TABLE public.feedback (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(50) REFERENCES public.students(username) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) CHECK (category IN ('Course Content', 'Instructor', 'Support', 'Platform', 'Suggestion')),
    status VARCHAR(50) DEFAULT 'Under Review',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 20. Support Tickets Table
CREATE TABLE public.support_tickets (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(50) REFERENCES public.students(username) ON DELETE CASCADE,
    ticket_number VARCHAR(20) UNIQUE NOT NULL,
    subject VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100),
    priority VARCHAR(20) CHECK (priority IN ('High', 'Medium', 'Low')),
    status VARCHAR(30) DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Resolved', 'Closed')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =========================================================================
-- SECTION 4: FINANCIAL MANAGEMENT & ACCOUNTING
-- =========================================================================

-- 21. Bank Accounts Table
CREATE TABLE public.bank_accounts (
    id VARCHAR(100) PRIMARY KEY,
    bank_name VARCHAR(255) NOT NULL,
    ifsc VARCHAR(100) NOT NULL,
    account_no VARCHAR(100) NOT NULL,
    account_type VARCHAR(100) DEFAULT 'Savings',
    branch VARCHAR(255),
    city VARCHAR(255),
    address TEXT,
    state VARCHAR(255),
    pincode VARCHAR(100),
    country VARCHAR(255) DEFAULT 'India',
    account_holder_name VARCHAR(255),
    currency VARCHAR(100) DEFAULT 'Indian Rupee (INR)',
    nickname VARCHAR(255),
    purpose VARCHAR(255),
    is_default BOOLEAN DEFAULT FALSE,
    balance NUMERIC DEFAULT 0,
    cleared_balance NUMERIC DEFAULT 0,
    in_transit_balance NUMERIC DEFAULT 0,
    status VARCHAR(100) DEFAULT 'Active',
    last_reconciled_date VARCHAR(100),
    last_reconciled_by VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 22. Invoices Table (Internal / Accountant Side)
CREATE TABLE public.invoices (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    roll VARCHAR(100) NOT NULL,
    course VARCHAR(255) NOT NULL,
    batch VARCHAR(255) NOT NULL,
    date VARCHAR(100) NOT NULL,
    due_date VARCHAR(100) NOT NULL,
    amount NUMERIC NOT NULL CHECK (amount >= 0),
    paid NUMERIC DEFAULT 0 CHECK (paid >= 0),
    status VARCHAR(100) DEFAULT 'Pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT chk_paid_limit CHECK (paid <= amount)
);

-- 23. Fee Invoices Table (External / Student Side)
CREATE TABLE public.fee_invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id VARCHAR(50) REFERENCES public.students(username) ON DELETE CASCADE,
    invoice_number VARCHAR(100) UNIQUE,
    date VARCHAR(100) NOT NULL,
    description TEXT,
    batch VARCHAR(255) NOT NULL,
    due_date VARCHAR(100) NOT NULL,
    amount NUMERIC NOT NULL CHECK (amount >= 0),
    paid NUMERIC DEFAULT 0 CHECK (paid >= 0),
    balance NUMERIC NOT NULL CHECK (balance >= 0),
    status VARCHAR(30) DEFAULT 'Due Soon' CHECK (status IN ('Paid', 'Due Soon', 'Overdue', 'Cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 24. Fee Collections Table (Receipt Journal)
CREATE TABLE public.fee_collections (
    receipt VARCHAR(100) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    student_id VARCHAR(100) NOT NULL,
    course VARCHAR(255) NOT NULL,
    batch VARCHAR(255) NOT NULL,
    invoice VARCHAR(100) NOT NULL,
    mode VARCHAR(100) NOT NULL,
    amount NUMERIC NOT NULL CHECK (amount > 0),
    date VARCHAR(100) NOT NULL,
    time VARCHAR(100) NOT NULL,
    status VARCHAR(100) DEFAULT 'Received',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 25. Expenses Table
CREATE TABLE public.expenses (
    id VARCHAR(100) PRIMARY KEY,
    expense_name VARCHAR(255) NOT NULL,
    vendor VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    date VARCHAR(100) NOT NULL,
    amount NUMERIC NOT NULL CHECK (amount > 0),
    status VARCHAR(100) DEFAULT 'Pending',
    payment_mode VARCHAR(100) NOT NULL,
    payment_account VARCHAR(255) NOT NULL,
    ref_invoice_no VARCHAR(100),
    bill_invoice_date VARCHAR(100),
    due_date VARCHAR(100),
    department VARCHAR(255),
    cost_center VARCHAR(255),
    project VARCHAR(255),
    tags TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 26. Cash Transactions Table
CREATE TABLE public.cash_transactions (
    id VARCHAR(100) PRIMARY KEY,
    date VARCHAR(100) NOT NULL,
    particulars TEXT NOT NULL,
    receipt_amount NUMERIC CHECK (receipt_amount >= 0),
    payment_amount NUMERIC CHECK (payment_amount >= 0),
    type VARCHAR(100) NOT NULL CHECK (type IN ('Receipt', 'Payment')),
    reference_type VARCHAR(100) NOT NULL,
    reference_no VARCHAR(100) NOT NULL,
    category VARCHAR(255),
    chart_of_account VARCHAR(255),
    remarks TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 27. Adjustments Table
CREATE TABLE public.adjustments (
    id VARCHAR(100) PRIMARY KEY,
    student_name VARCHAR(255) NOT NULL,
    roll_no VARCHAR(100) NOT NULL,
    department VARCHAR(255) NOT NULL,
    date VARCHAR(100) NOT NULL,
    time VARCHAR(100) NOT NULL,
    type VARCHAR(100) NOT NULL CHECK (type IN ('Credit', 'Debit')),
    reason_category VARCHAR(255) NOT NULL,
    reason_details TEXT NOT NULL,
    amount NUMERIC NOT NULL CHECK (amount > 0),
    affects VARCHAR(100) DEFAULT 'None',
    affects_no VARCHAR(100),
    status VARCHAR(100) DEFAULT 'Pending',
    reference_no VARCHAR(100),
    tags TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 28. Refunds Table
CREATE TABLE public.refunds (
    id VARCHAR(100) PRIMARY KEY,
    student_name VARCHAR(255) NOT NULL,
    roll_no VARCHAR(100) NOT NULL,
    invoice_no VARCHAR(100) NOT NULL,
    date VARCHAR(100) NOT NULL,
    time VARCHAR(100) NOT NULL,
    type VARCHAR(100) NOT NULL,
    amount NUMERIC NOT NULL CHECK (amount > 0),
    status VARCHAR(100) DEFAULT 'Pending',
    refund_to VARCHAR(255) NOT NULL,
    account_detail VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 29. Journal Entries Table
CREATE TABLE public.journal_entries (
    id VARCHAR(100) PRIMARY KEY,
    date VARCHAR(100) NOT NULL,
    reference VARCHAR(100) DEFAULT '—',
    description TEXT NOT NULL,
    debit NUMERIC NOT NULL CHECK (debit >= 0),
    credit NUMERIC NOT NULL CHECK (credit >= 0),
    status VARCHAR(100) DEFAULT 'Balanced',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =========================================================================
-- SECTION 5: MESSAGING & REALTIME ENGINE
-- =========================================================================

-- 30. Conversations Table
CREATE TABLE public.conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(50) DEFAULT 'direct' CHECK (type IN ('direct', 'group')),
    name VARCHAR(150),
    created_by VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 31. Conversation Members Table
CREATE TABLE public.conversation_members (
    conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
    user_id VARCHAR(50) REFERENCES public.users(id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (conversation_id, user_id)
);

-- 32. Messages Table
CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id VARCHAR(50) REFERENCES public.users(id) ON DELETE SET NULL,
    message TEXT,
    message_type VARCHAR(50) DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'pdf', 'document')),
    attachment_url TEXT,
    edited_at TIMESTAMPTZ,
    deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 33. Message Status Table (Read Receipts)
CREATE TABLE public.message_status (
    message_id UUID REFERENCES public.messages(id) ON DELETE CASCADE,
    user_id VARCHAR(50) REFERENCES public.users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'sent' CHECK (status IN ('sent', 'delivered', 'seen')),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (message_id, user_id)
);

-- 34. Typing Status Table
CREATE TABLE public.typing_status (
    conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
    user_id VARCHAR(50) REFERENCES public.users(id) ON DELETE CASCADE,
    is_typing BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (conversation_id, user_id)
);

-- 35. User Presence Table
CREATE TABLE public.user_presence (
    user_id VARCHAR(50) PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'offline' CHECK (status IN ('online', 'offline')),
    last_seen TIMESTAMPTZ DEFAULT NOW()
);

-- 36. Chats Table (Internal Old System Chats)
CREATE TABLE public.chats (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(100),
    avatar VARCHAR(255),
    avatar_bg VARCHAR(100) DEFAULT 'bg-indigo-100 text-indigo-700',
    last_message TEXT,
    time VARCHAR(50),
    badge INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'offline',
    messages JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 37. WhatsApp Chats Table (Mock Channel)
CREATE TABLE public.whatsapp_chats (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    avatar VARCHAR(255),
    last_msg TEXT,
    time VARCHAR(50),
    unread BOOLEAN DEFAULT FALSE,
    phone VARCHAR(20),
    messages JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =========================================================================
-- SECTION 6: SAAS SUPER-ADMIN CONSOLE
-- =========================================================================

-- 38. Subscriptions Table (Institute Billings)
CREATE TABLE public.subscriptions (
    id SERIAL PRIMARY KEY,
    institute_id INTEGER REFERENCES public.institutes(id) ON DELETE CASCADE,
    institute_name VARCHAR(255),
    institute_code VARCHAR(100),
    plan_name VARCHAR(100) NOT NULL,
    billing_cycle VARCHAR(50) CHECK (billing_cycle IN ('Monthly', 'Yearly')),
    status VARCHAR(30) DEFAULT 'Active' CHECK (status IN ('Active', 'Pending', 'Cancelled', 'Overdue')),
    start_date TIMESTAMPTZ NOT NULL,
    next_billing_date TIMESTAMPTZ NOT NULL,
    amount NUMERIC NOT NULL CHECK (amount >= 0),
    total_amount NUMERIC CHECK (total_amount >= 0),
    payment_method VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 39. Transactions Table (SaaS Billing Ledger)
CREATE TABLE public.transactions (
    id SERIAL PRIMARY KEY,
    invoice_id VARCHAR(100) UNIQUE NOT NULL,
    institute_name VARCHAR(255) NOT NULL,
    institute_id INTEGER REFERENCES public.institutes(id) ON DELETE CASCADE,
    plan_name VARCHAR(100) NOT NULL,
    amount NUMERIC NOT NULL CHECK (amount >= 0),
    payment_method VARCHAR(100),
    status VARCHAR(50) DEFAULT 'Paid' CHECK (status IN ('Paid', 'Failed', 'Refunded', 'Success')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 40. Saved Reports Table
CREATE TABLE public.saved_reports (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) DEFAULT 'Financial',
    report_type VARCHAR(100) DEFAULT 'Summary',
    selected_modules JSONB,
    selected_fields JSONB,
    aggregation VARCHAR(100),
    filters JSONB,
    layout VARCHAR(50),
    export_format VARCHAR(30),
    schedule_report BOOLEAN DEFAULT FALSE,
    schedule_frequency VARCHAR(50),
    created_by VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 41. System Logs Table (Platform-Wide Audit Trial)
CREATE TABLE public.system_logs (
    id SERIAL PRIMARY KEY,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    user_name VARCHAR(100) NOT NULL,
    user_email VARCHAR(100) NOT NULL,
    module VARCHAR(100) NOT NULL,
    action VARCHAR(100) NOT NULL,
    action_status VARCHAR(50) NOT NULL,
    details TEXT,
    ip_address VARCHAR(50),
    log_level VARCHAR(20) DEFAULT 'Info' CHECK (log_level IN ('Info', 'Warning', 'Error', 'Critical'))
);

-- =========================================================================
-- SECTION 7: ADMINISTRATIVE SETTINGS & METADATA
-- =========================================================================

-- 42. Admission Settings Table
CREATE TABLE public.admission_settings (
    id SERIAL PRIMARY KEY,
    current_intake VARCHAR(50) DEFAULT 'June 2025',
    intake_end_date DATE DEFAULT '2025-06-30',
    assignment_rule VARCHAR(100) DEFAULT 'Round Robin (Equal Distribution)',
    auto_assign_telecallers BOOLEAN DEFAULT TRUE,
    re_assign_unresponsive_leads BOOLEAN DEFAULT FALSE,
    daily_call_goal INTEGER DEFAULT 100,
    daily_goal_reminder BOOLEAN DEFAULT TRUE,
    hot_lead_threshold INTEGER DEFAULT 70,
    warm_lead_threshold INTEGER DEFAULT 40,
    cold_lead_threshold INTEGER DEFAULT 0,
    enable_email_notifications BOOLEAN DEFAULT TRUE,
    enable_whatsapp_notifications BOOLEAN DEFAULT TRUE,
    courses TEXT DEFAULT '[]', -- JSON String fallback
    batches TEXT DEFAULT '[]', -- JSON String fallback
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 43. Staff Table (Branch Manager Resource Management)
CREATE TABLE public.staff (
    id SERIAL PRIMARY KEY,
    staff_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    full_name VARCHAR(150),
    email VARCHAR(100) UNIQUE NOT NULL,
    department VARCHAR(100),
    role VARCHAR(100),
    status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Suspended')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 44. Admissions Table (Branch Manager Admissions Tracking)
CREATE TABLE public.admissions (
    id SERIAL PRIMARY KEY,
    adm_no VARCHAR(100) UNIQUE NOT NULL,
    student_name VARCHAR(150) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    course VARCHAR(150) NOT NULL,
    batch VARCHAR(100) NOT NULL,
    fee_status VARCHAR(50) DEFAULT 'Unpaid' CHECK (fee_status IN ('Paid', 'Unpaid', 'Partial')),
    status VARCHAR(50) DEFAULT 'Pending' CHECK (status IN ('Approved', 'Pending', 'Under Review')),
    assigned_to VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 45. Internships Table
CREATE TABLE public.internships (
    id SERIAL PRIMARY KEY,
    company_name VARCHAR(100) NOT NULL,
    logo_color VARCHAR(100) DEFAULT 'bg-blue-50 text-blue-700',
    role VARCHAR(100),
    type VARCHAR(50) DEFAULT 'On-site',
    stipend VARCHAR(100),
    duration VARCHAR(50),
    last_date_apply VARCHAR(50),
    days_left INTEGER DEFAULT 0,
    eligible_students INTEGER DEFAULT 0,
    applications INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'Active',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 46. Activities Table
CREATE TABLE public.activities (
    id SERIAL PRIMARY KEY,
    text TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'Info',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 47. Tasks Table
CREATE TABLE public.tasks (
    id SERIAL PRIMARY KEY,
    text TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'General',
    completed BOOLEAN DEFAULT FALSE,
    due_date VARCHAR(50) DEFAULT 'Today',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 48. Announcements Table (Platform Broadcasts)
CREATE TABLE public.announcements (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    type VARCHAR(100) DEFAULT 'General',
    target_audience VARCHAR(100) DEFAULT 'All Students',
    status VARCHAR(50) DEFAULT 'Published' CHECK (status IN ('Published', 'Scheduled', 'Draft')),
    publish_date TIMESTAMPTZ DEFAULT NOW(),
    publish_time VARCHAR(20),
    pin_to_top BOOLEAN DEFAULT FALSE,
    priority VARCHAR(50) DEFAULT 'Standard' CHECK (priority IN ('Important', 'Standard')),
    sender VARCHAR(100) DEFAULT 'Admin',
    is_new BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 49. Email Campaigns Table
CREATE TABLE public.email_campaigns (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    subject VARCHAR(255),
    type VARCHAR(50) DEFAULT 'Promotional',
    audience VARCHAR(100),
    audience_count INTEGER DEFAULT 0,
    sent_date VARCHAR(50) DEFAULT '-',
    sent_time VARCHAR(50) DEFAULT '-',
    open_rate NUMERIC(5,2) DEFAULT 0.00,
    open_count INTEGER DEFAULT 0,
    click_rate NUMERIC(5,2) DEFAULT 0.00,
    click_count INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'Draft',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =========================================================================
-- SECTION 8: SEED INITIAL MOCK DATA
-- =========================================================================

-- Seed Institutes
INSERT INTO public.institutes (id, name, code, contact_person, plan_name, email, phone, status, address)
VALUES 
(1, 'Excel Computer Institute', 'INST-1001', 'Rahul Verma', 'Enterprise', 'info@excel.edu.in', '+91 9988776655', 'Active', 'Connaught Place, New Delhi'),
(2, 'Future Tech Academy', 'INST-1002', 'Amit Kumar', 'Standard', 'contact@futuretech.edu', '+91 8877665544', 'Active', 'Sector 62, Noida')
ON CONFLICT (id) DO NOTHING;

-- Seed Users (Hierarchical Chain)
-- 1. Super Admin
INSERT INTO public.users (id, name, email, phone, role, department, status, campus, created_by_id, reporting_to_id)
VALUES ('USR-SUPER-ADMIN-01', 'System Administrator', 'admin@educrm.ai', '+91 9999911111', 'Super Admin', 'Management', 'Active', 'Main Campus', NULL, NULL)
ON CONFLICT (id) DO NOTHING;

-- 2. Institute Owner (Created by Super Admin)
INSERT INTO public.users (id, name, email, phone, role, department, status, campus, created_by_id, reporting_to_id)
VALUES ('USR-OWNER-01', 'Vikram Aditya', 'vikram.owner@excel.edu.in', '+91 9999922222', 'Institute Owner', 'Management', 'Active', 'Main Campus', 'USR-SUPER-ADMIN-01', 'USR-SUPER-ADMIN-01')
ON CONFLICT (id) DO NOTHING;

-- 3. Institute Admin (Created by Institute Owner)
INSERT INTO public.users (id, name, email, phone, role, department, status, campus, created_by_id, reporting_to_id)
VALUES ('USR-ADMIN-01', 'Rohan Mehra', 'rohan.admin@excel.edu.in', '+91 9999933333', 'Institute Admin', 'Administration', 'Active', 'Main Campus', 'USR-OWNER-01', 'USR-OWNER-01')
ON CONFLICT (id) DO NOTHING;

-- 4. Branch Manager (Created by Institute Admin)
INSERT INTO public.users (id, name, email, phone, role, department, status, campus, created_by_id, reporting_to_id)
VALUES ('USR-BM-01', 'Siddharth Sen', 'siddharth.bm@excel.edu.in', '+91 9999944444', 'Branch Manager', 'Management', 'Active', 'Main Campus', 'USR-ADMIN-01', 'USR-ADMIN-01')
ON CONFLICT (id) DO NOTHING;

-- 5. Accountant (Created by Institute Admin)
INSERT INTO public.users (id, name, email, phone, role, department, status, campus, created_by_id, reporting_to_id)
VALUES ('USR-ACCT-01', 'Amit Kumar', 'amit.kumar@educrm.ai', '+91 9888855555', 'Accountant', 'Finance', 'Active', 'Main Campus', 'USR-ADMIN-01', 'USR-BM-01')
ON CONFLICT (id) DO NOTHING;

-- 6. Admission Manager (Created by Branch Manager)
INSERT INTO public.users (id, name, email, phone, role, department, status, campus, created_by_id, reporting_to_id)
VALUES ('USR-AM-01', 'Rahul Verma', 'rahul.verma@educrm.ai', '+91 9888877777', 'Admission Manager', 'Management', 'Active', 'Main Campus', 'USR-BM-01', 'USR-BM-01')
ON CONFLICT (id) DO NOTHING;

-- 7. Trainer (Created by Branch Manager)
INSERT INTO public.users (id, name, email, phone, role, department, status, campus, created_by_id, reporting_to_id)
VALUES ('USR-TR-01', 'Donia Patel', 'donia.patel@educrm.ai', '+91 9888844444', 'Trainer', 'Academics', 'Active', 'City Campus', 'USR-BM-01', 'USR-BM-01')
ON CONFLICT (id) DO NOTHING;

-- 8. Telecaller (Created by Admission Manager)
INSERT INTO public.users (id, name, email, phone, role, department, status, campus, created_by_id, reporting_to_id)
VALUES ('USR-TC-01', 'Ramesh Kumar', 'ramesh.kumar@educrm.ai', '+91 9000011111', 'Telecaller', 'Admissions', 'Active', 'Main Campus', 'USR-AM-01', 'USR-AM-01')
ON CONFLICT (id) DO NOTHING;

-- Seed Counsellors
INSERT INTO public.counsellors (name, leads, enquiries, applications, admissions, rate) VALUES
('Neha Sharma', 350, 42, 28, 12, '3.43%'),
('Amit Kumar', 280, 35, 21, 9, '3.21%'),
('Donia Patel', 410, 48, 32, 15, '3.66%')
ON CONFLICT DO NOTHING;

-- Seed Leads
INSERT INTO public.leads (id, name, email, phone, course, source, status, counsellor) VALUES
(1, 'Lokesh S', 'sureshlokesh384@gmail.com', '9176134092', 'B.Tech (CSE)', 'Website', 'New Leads', 'Neha Sharma'),
(2, 'Rohit Kumar', 'rohit.kumar@gmail.com', '+91 9999988888', 'Full Stack Development', 'Website', 'Interested', 'Neha Sharma'),
(3, 'Priya Mehta', 'priya.mehta@yahoo.com', '+91 9999977777', 'Digital Marketing', 'Counsellor', 'Contacted', 'Amit Kumar')
ON CONFLICT (id) DO NOTHING;

-- Seed Students
INSERT INTO public.students (id, name, username, course, batch, status, phone, fees_progress, admission_date, email) VALUES
(1, 'Karan Patel', 'ENR-2025-0842', 'Data Science', 'Weekend Batch A', 'Active', '+91 9123456780', 'Fully Paid', '2025-05-20', 'karan.patel@gmail.com'),
(2, 'Rahul Das', 'ENR-2025-0843', 'Full Stack Development', 'Weekday Morning', 'Active', '+91 9123456781', 'Partial Payment', '2025-05-22', 'rahul.das@gmail.com')
ON CONFLICT (id) DO NOTHING;

-- Student User Accounts (Created by Admission Manager)
INSERT INTO public.users (id, name, email, phone, role, department, status, campus, created_by_id, reporting_to_id)
VALUES 
('USR-STUDENT-01', 'Karan Patel', 'karan.patel@gmail.com', '+91 9123456780', 'Student', 'Academics', 'Active', 'Main Campus', 'USR-AM-01', 'USR-TR-01'),
('USR-STUDENT-02', 'Rahul Das', 'rahul.das@gmail.com', '+91 9123456781', 'Student', 'Academics', 'Active', 'Main Campus', 'USR-AM-01', 'USR-TR-01')
ON CONFLICT (id) DO NOTHING;

-- Seed Batches
INSERT INTO public.batches (id, title, code, status, schedule_days, schedule_time, duration, date_range, instructor_name, theme) VALUES
('BCH-DS-2025A', 'Weekend Batch A - Data Science', 'DS-2025A', 'Active', 'Sat, Sun', '10:00 AM - 01:00 PM', '6 Months', '2025-05-20 - 2025-11-20', 'Donia Patel', 'indigo'),
('BCH-FSD-2025B', 'Weekday Morning - Java FSD', 'FSD-2025B', 'Active', 'Mon-Fri', '09:00 AM - 12:00 PM', '6 Months', '2025-05-22 - 2025-11-22', 'Ritu Phogat', 'blue')
ON CONFLICT (id) DO NOTHING;

-- Seed Enrolled Courses
INSERT INTO public.enrolled_courses (student_id, course_id, batch_id, progress_percent, modules_completed, total_modules) VALUES
('ENR-2025-0842', 'DS-01', 'BCH-DS-2025A', 45, 4, 9),
('ENR-2025-0843', 'FSD-01', 'BCH-FSD-2025B', 12, 1, 8)
ON CONFLICT DO NOTHING;

-- Seed Fee Invoices
INSERT INTO public.fee_invoices (student_id, invoice_number, date, description, batch, due_date, amount, paid, balance, status) VALUES
('ENR-2025-0842', 'INV-2025-0842-1', 'May 20, 2025', 'Tuition Fees - First Installment', 'Weekend Batch A', 'June 20, 2025', 3500, 3500, 0, 'Paid'),
('ENR-2025-0843', 'INV-2025-0843-1', 'May 22, 2025', 'Tuition Fees - Course Enrolment', 'Weekday Morning', 'June 22, 2025', 2500, 1200, 1300, 'Due Soon')
ON CONFLICT DO NOTHING;

-- Seed Assignments
INSERT INTO public.assignments (student_id, title, description, status, due_date, due_time, score, max_score, theme, type, course, batch) VALUES
('ENR-2025-0842', 'Intro to NumPy Arrays', 'Complete the array operations and submission notebook.', 'Submitted', 'July 30, 2026', '11:59 PM', '-', '100', 'indigo', 'Practical', 'Data Science', 'Weekend Batch A'),
('ENR-2025-0842', 'Linear Regression Models', 'Build a regression model on housing dataset.', 'Pending', 'August 15, 2026', '11:59 PM', '-', '100', 'indigo', 'Project', 'Data Science', 'Weekend Batch A'),
('ENR-2025-0843', 'Java OOP Inheritance', 'Define base class Vehicles and sub classes.', 'Graded', 'June 10, 2026', '11:59 PM', '92', '100', 'blue', 'Theory', 'Full Stack Development', 'Weekday Morning')
ON CONFLICT DO NOTHING;

-- Seed Support Tickets
INSERT INTO public.support_tickets (student_id, ticket_number, subject, description, category, priority, status) VALUES
('ENR-2025-0842', '#TKT-824', 'Unable to access study material downloads', 'Getting a permission error when trying to fetch PDFs.', 'Technical', 'High', 'Open'),
('ENR-2025-0843', '#TKT-912', 'Request for batch timing transfer', 'Requesting shift from weekday morning to weekend batch.', 'Administrative', 'Medium', 'In Progress')
ON CONFLICT DO NOTHING;

-- =========================================================================
-- SECTION 9: DATABASE INDEXES & OPTIMIZATIONS
-- =========================================================================

CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS idx_users_created_by ON public.users(created_by_id);
CREATE INDEX IF NOT EXISTS idx_users_reporting_to ON public.users(reporting_to_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);
CREATE INDEX IF NOT EXISTS idx_follow_ups_lead ON public.follow_ups(lead_id);
CREATE INDEX IF NOT EXISTS idx_calls_lead ON public.calls(lead_id);
CREATE INDEX IF NOT EXISTS idx_enrolled_courses_student ON public.enrolled_courses(student_id);
CREATE INDEX IF NOT EXISTS idx_fee_invoices_student ON public.fee_invoices(student_id);
CREATE INDEX IF NOT EXISTS idx_assignments_student ON public.assignments(student_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_student ON public.support_tickets(student_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_conversation_members_user ON public.conversation_members(user_id);
CREATE INDEX IF NOT EXISTS idx_system_logs_module ON public.system_logs(module);
CREATE INDEX IF NOT EXISTS idx_saved_reports_creator ON public.saved_reports(created_by);
