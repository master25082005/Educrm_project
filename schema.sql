


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;




ALTER SCHEMA "public" OWNER TO "postgres";


CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pg_trgm" WITH SCHEMA "public";






CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";






CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";






CREATE TYPE "public"."announcement_status" AS ENUM (
    'draft',
    'published',
    'archived'
);


ALTER TYPE "public"."announcement_status" OWNER TO "postgres";


COMMENT ON TYPE "public"."announcement_status" IS 'Announcement publishing status.';



CREATE TYPE "public"."announcement_type" AS ENUM (
    'general',
    'academic',
    'event',
    'emergency'
);


ALTER TYPE "public"."announcement_type" OWNER TO "postgres";


COMMENT ON TYPE "public"."announcement_type" IS 'Announcement category.';



CREATE TYPE "public"."assessment_status" AS ENUM (
    'draft',
    'scheduled',
    'published',
    'completed',
    'archived'
);


ALTER TYPE "public"."assessment_status" OWNER TO "postgres";


COMMENT ON TYPE "public"."assessment_status" IS 'Assessment lifecycle status.';



CREATE TYPE "public"."assignment_status" AS ENUM (
    'draft',
    'published',
    'closed',
    'archived'
);


ALTER TYPE "public"."assignment_status" OWNER TO "postgres";


COMMENT ON TYPE "public"."assignment_status" IS 'Assignment publication status.';



CREATE TYPE "public"."attendance_status" AS ENUM (
    'present',
    'absent',
    'late',
    'excused'
);


ALTER TYPE "public"."attendance_status" OWNER TO "postgres";


COMMENT ON TYPE "public"."attendance_status" IS 'Attendance state for a student.';



CREATE TYPE "public"."batch_mode" AS ENUM (
    'online',
    'offline',
    'hybrid'
);


ALTER TYPE "public"."batch_mode" OWNER TO "postgres";


COMMENT ON TYPE "public"."batch_mode" IS 'Delivery mode of a batch.';



CREATE TYPE "public"."batch_status" AS ENUM (
    'planned',
    'upcoming',
    'active',
    'completed',
    'cancelled'
);


ALTER TYPE "public"."batch_status" OWNER TO "postgres";


COMMENT ON TYPE "public"."batch_status" IS 'Current batch lifecycle status.';



CREATE TYPE "public"."class_mode" AS ENUM (
    'online',
    'offline',
    'hybrid'
);


ALTER TYPE "public"."class_mode" OWNER TO "postgres";


COMMENT ON TYPE "public"."class_mode" IS 'Delivery mode of an individual class.';



CREATE TYPE "public"."class_status" AS ENUM (
    'scheduled',
    'ongoing',
    'completed',
    'cancelled',
    'rescheduled'
);


ALTER TYPE "public"."class_status" OWNER TO "postgres";


COMMENT ON TYPE "public"."class_status" IS 'Current status of a class.';



CREATE TYPE "public"."contact_permission" AS ENUM (
    'everyone',
    'institution_only',
    'nobody'
);


ALTER TYPE "public"."contact_permission" OWNER TO "postgres";


COMMENT ON TYPE "public"."contact_permission" IS 'Who may contact the user through the platform.';



CREATE TYPE "public"."conversation_type" AS ENUM (
    'direct',
    'group'
);


ALTER TYPE "public"."conversation_type" OWNER TO "postgres";


COMMENT ON TYPE "public"."conversation_type" IS 'Conversation type.';



CREATE TYPE "public"."deletion_request_status" AS ENUM (
    'pending',
    'approved',
    'rejected',
    'cancelled',
    'completed'
);


ALTER TYPE "public"."deletion_request_status" OWNER TO "postgres";


COMMENT ON TYPE "public"."deletion_request_status" IS 'Status of an account deletion request.';



CREATE TYPE "public"."device_type" AS ENUM (
    'desktop',
    'laptop',
    'tablet',
    'mobile',
    'unknown'
);


ALTER TYPE "public"."device_type" OWNER TO "postgres";


COMMENT ON TYPE "public"."device_type" IS 'Type of connected device.';



CREATE TYPE "public"."export_request_status" AS ENUM (
    'pending',
    'processing',
    'completed',
    'failed',
    'expired',
    'cancelled'
);


ALTER TYPE "public"."export_request_status" OWNER TO "postgres";


COMMENT ON TYPE "public"."export_request_status" IS 'Status of an account export request.';



CREATE TYPE "public"."feedback_type" AS ENUM (
    'course',
    'trainer',
    'class',
    'general'
);


ALTER TYPE "public"."feedback_type" OWNER TO "postgres";


COMMENT ON TYPE "public"."feedback_type" IS 'Type of student feedback.';



CREATE TYPE "public"."gender" AS ENUM (
    'male',
    'female',
    'other',
    'prefer_not_to_say'
);


ALTER TYPE "public"."gender" OWNER TO "postgres";


COMMENT ON TYPE "public"."gender" IS 'User gender.';



CREATE TYPE "public"."material_type" AS ENUM (
    'document',
    'presentation',
    'video',
    'audio',
    'spreadsheet',
    'archive',
    'link',
    'other'
);


ALTER TYPE "public"."material_type" OWNER TO "postgres";


COMMENT ON TYPE "public"."material_type" IS 'Supported learning material types.';



CREATE TYPE "public"."message_type" AS ENUM (
    'text',
    'image',
    'video',
    'audio',
    'file',
    'system'
);


ALTER TYPE "public"."message_type" OWNER TO "postgres";


COMMENT ON TYPE "public"."message_type" IS 'Message content type.';



CREATE TYPE "public"."notice_status" AS ENUM (
    'draft',
    'published',
    'archived'
);


ALTER TYPE "public"."notice_status" OWNER TO "postgres";


COMMENT ON TYPE "public"."notice_status" IS 'Notice publishing status.';



CREATE TYPE "public"."notification_type" AS ENUM (
    'assignment',
    'assessment',
    'announcement',
    'notice',
    'message',
    'attendance',
    'class',
    'feedback',
    'system'
);


ALTER TYPE "public"."notification_type" OWNER TO "postgres";


COMMENT ON TYPE "public"."notification_type" IS 'Notification category.';



CREATE TYPE "public"."profile_visibility" AS ENUM (
    'public',
    'institution',
    'private'
);


ALTER TYPE "public"."profile_visibility" OWNER TO "postgres";


COMMENT ON TYPE "public"."profile_visibility" IS 'Profile visibility level.';



CREATE TYPE "public"."role_name" AS ENUM (
    'super_admin',
    'institute_admin',
    'trainer',
    'student'
);


ALTER TYPE "public"."role_name" OWNER TO "postgres";


COMMENT ON TYPE "public"."role_name" IS 'Supported application roles.';



CREATE TYPE "public"."student_status" AS ENUM (
    'active',
    'graduated',
    'completed',
    'inactive',
    'suspended',
    'dropped'
);


ALTER TYPE "public"."student_status" OWNER TO "postgres";


COMMENT ON TYPE "public"."student_status" IS 'Student academic lifecycle status.';



CREATE TYPE "public"."theme" AS ENUM (
    'light',
    'dark',
    'system'
);


ALTER TYPE "public"."theme" OWNER TO "postgres";


COMMENT ON TYPE "public"."theme" IS 'UI theme preference.';



CREATE TYPE "public"."user_status" AS ENUM (
    'active',
    'inactive',
    'pending',
    'suspended',
    'archived'
);


ALTER TYPE "public"."user_status" OWNER TO "postgres";


COMMENT ON TYPE "public"."user_status" IS 'Overall account status within the application.';



CREATE OR REPLACE FUNCTION "public"."get_my_user_id"() RETURNS "text"
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
  SELECT COALESCE(
    (SELECT id FROM users WHERE id = auth.uid()::text LIMIT 1),
    auth.uid()::text
  );
$$;


ALTER FUNCTION "public"."get_my_user_id"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."is_conversation_member"("conv_id" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
  SELECT EXISTS (
    SELECT 1 FROM conversation_members
    WHERE conversation_id = conv_id
      AND user_id = get_my_user_id()
  );
$$;


ALTER FUNCTION "public"."is_conversation_member"("conv_id" "uuid") OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."activities" (
    "id" integer NOT NULL,
    "text" "text" NOT NULL,
    "type" character varying(50) DEFAULT 'Info'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."activities" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."activities_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."activities_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."activities_id_seq" OWNED BY "public"."activities"."id";



CREATE TABLE IF NOT EXISTS "public"."adjustments" (
    "id" character varying(100) NOT NULL,
    "student_name" character varying(255) NOT NULL,
    "roll_no" character varying(100) NOT NULL,
    "department" character varying(255) NOT NULL,
    "date" character varying(100) NOT NULL,
    "time" character varying(100) NOT NULL,
    "type" character varying(100) NOT NULL,
    "reason_category" character varying(255) NOT NULL,
    "reason_details" "text" NOT NULL,
    "amount" numeric NOT NULL,
    "affects" character varying(100) DEFAULT 'None'::character varying,
    "affects_no" character varying(100),
    "status" character varying(100) DEFAULT 'Pending'::character varying,
    "reference_no" character varying(100),
    "tags" "text",
    "notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "adjustments_amount_check" CHECK (("amount" > (0)::numeric)),
    CONSTRAINT "adjustments_type_check" CHECK ((("type")::"text" = ANY ((ARRAY['Credit'::character varying, 'Debit'::character varying])::"text"[])))
);


ALTER TABLE "public"."adjustments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."admission_settings" (
    "id" integer NOT NULL,
    "current_intake" character varying(50) DEFAULT 'June 2025'::character varying,
    "intake_end_date" "date" DEFAULT '2025-06-30'::"date",
    "assignment_rule" character varying(100) DEFAULT 'Round Robin (Equal Distribution)'::character varying,
    "auto_assign_telecallers" boolean DEFAULT true,
    "re_assign_unresponsive_leads" boolean DEFAULT false,
    "daily_call_goal" integer DEFAULT 100,
    "daily_goal_reminder" boolean DEFAULT true,
    "hot_lead_threshold" integer DEFAULT 70,
    "warm_lead_threshold" integer DEFAULT 40,
    "cold_lead_threshold" integer DEFAULT 0,
    "enable_email_notifications" boolean DEFAULT true,
    "enable_whatsapp_notifications" boolean DEFAULT true,
    "courses" "text" DEFAULT '[]'::"text",
    "batches" "text" DEFAULT '[]'::"text",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."admission_settings" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."admission_settings_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."admission_settings_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."admission_settings_id_seq" OWNED BY "public"."admission_settings"."id";



CREATE TABLE IF NOT EXISTS "public"."admissions" (
    "id" integer NOT NULL,
    "adm_no" character varying(100) NOT NULL,
    "student_name" character varying(150) NOT NULL,
    "email" character varying(100) NOT NULL,
    "phone" character varying(20) NOT NULL,
    "course" character varying(150) NOT NULL,
    "batch" character varying(100) NOT NULL,
    "fee_status" character varying(50) DEFAULT 'Unpaid'::character varying,
    "status" character varying(50) DEFAULT 'Pending'::character varying,
    "assigned_to" character varying(100),
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "admissions_fee_status_check" CHECK ((("fee_status")::"text" = ANY ((ARRAY['Paid'::character varying, 'Unpaid'::character varying, 'Partial'::character varying])::"text"[]))),
    CONSTRAINT "admissions_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['Approved'::character varying, 'Pending'::character varying, 'Under Review'::character varying])::"text"[])))
);


ALTER TABLE "public"."admissions" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."admissions_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."admissions_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."admissions_id_seq" OWNED BY "public"."admissions"."id";



CREATE TABLE IF NOT EXISTS "public"."announcements" (
    "id" integer NOT NULL,
    "title" character varying(255) NOT NULL,
    "content" "text" NOT NULL,
    "type" character varying(100) DEFAULT 'General'::character varying,
    "target_audience" character varying(100) DEFAULT 'All Students'::character varying,
    "status" character varying(50) DEFAULT 'Published'::character varying,
    "publish_date" timestamp with time zone DEFAULT "now"(),
    "publish_time" character varying(20),
    "pin_to_top" boolean DEFAULT false,
    "priority" character varying(50) DEFAULT 'Standard'::character varying,
    "sender" character varying(100) DEFAULT 'Admin'::character varying,
    "is_new" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "announcements_priority_check" CHECK ((("priority")::"text" = ANY ((ARRAY['Important'::character varying, 'Standard'::character varying])::"text"[]))),
    CONSTRAINT "announcements_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['Published'::character varying, 'Scheduled'::character varying, 'Draft'::character varying])::"text"[])))
);


ALTER TABLE "public"."announcements" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."announcements_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."announcements_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."announcements_id_seq" OWNED BY "public"."announcements"."id";



CREATE TABLE IF NOT EXISTS "public"."assignments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "student_id" character varying(50),
    "title" character varying(255) NOT NULL,
    "description" "text",
    "status" character varying(20) DEFAULT 'Pending'::character varying,
    "due_date" character varying(50),
    "due_time" character varying(50),
    "score" character varying(20) DEFAULT '-'::character varying,
    "max_score" character varying(20) DEFAULT '100'::character varying,
    "theme" character varying(50) DEFAULT 'indigo'::character varying,
    "type" character varying(50),
    "course" character varying(100),
    "batch" character varying(100),
    "submitted_at" timestamp with time zone,
    "grade" character varying(10),
    "feedback" "text",
    "max_marks" integer DEFAULT 100,
    "obtained_marks" integer,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "assignments_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['Pending'::character varying, 'Submitted'::character varying, 'Graded'::character varying])::"text"[])))
);


ALTER TABLE "public"."assignments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."attendance_records" (
    "id" integer NOT NULL,
    "student_id" character varying(50),
    "date" "date" NOT NULL,
    "day" character varying(20),
    "course" character varying(100),
    "batch" character varying(50),
    "time" character varying(50),
    "status" character varying(20),
    "remarks" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "attendance_records_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['Present'::character varying, 'Absent'::character varying, 'Late'::character varying])::"text"[])))
);


ALTER TABLE "public"."attendance_records" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."attendance_records_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."attendance_records_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."attendance_records_id_seq" OWNED BY "public"."attendance_records"."id";



CREATE TABLE IF NOT EXISTS "public"."bank_accounts" (
    "id" character varying(100) NOT NULL,
    "bank_name" character varying(255) NOT NULL,
    "ifsc" character varying(100) NOT NULL,
    "account_no" character varying(100) NOT NULL,
    "account_type" character varying(100) DEFAULT 'Savings'::character varying,
    "branch" character varying(255),
    "city" character varying(255),
    "address" "text",
    "state" character varying(255),
    "pincode" character varying(100),
    "country" character varying(255) DEFAULT 'India'::character varying,
    "account_holder_name" character varying(255),
    "currency" character varying(100) DEFAULT 'Indian Rupee (INR)'::character varying,
    "nickname" character varying(255),
    "purpose" character varying(255),
    "is_default" boolean DEFAULT false,
    "balance" numeric DEFAULT 0,
    "cleared_balance" numeric DEFAULT 0,
    "in_transit_balance" numeric DEFAULT 0,
    "status" character varying(100) DEFAULT 'Active'::character varying,
    "last_reconciled_date" character varying(100),
    "last_reconciled_by" character varying(255),
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."bank_accounts" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."batches" (
    "id" character varying(50) NOT NULL,
    "title" character varying(150) NOT NULL,
    "code" character varying(50) NOT NULL,
    "status" character varying(50) DEFAULT 'Active'::character varying,
    "schedule_days" character varying(100),
    "schedule_time" character varying(100),
    "duration" character varying(50),
    "date_range" character varying(100),
    "instructor_name" character varying(100),
    "theme" character varying(50) DEFAULT 'indigo'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."batches" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."branch_managed_users" (
    "id" character varying(50) NOT NULL,
    "name" character varying(100) NOT NULL,
    "email" character varying(100) NOT NULL,
    "phone" character varying(20),
    "role" character varying(50) NOT NULL,
    "department" character varying(50) DEFAULT 'General'::character varying,
    "status" character varying(20) DEFAULT 'Active'::character varying,
    "branch" character varying(100) DEFAULT 'New Delhi Branch'::character varying,
    "date_of_joining" character varying(50),
    "avatar" "text",
    "created_by_id" character varying(50),
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "branch_managed_users_role_check" CHECK ((("role")::"text" = ANY ((ARRAY['Admission Manager'::character varying, 'Trainer'::character varying, 'Branch Manager'::character varying])::"text"[]))),
    CONSTRAINT "branch_managed_users_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['Active'::character varying, 'Inactive'::character varying, 'Out of Office'::character varying])::"text"[])))
);


ALTER TABLE "public"."branch_managed_users" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."branch_staff" (
    "id" integer NOT NULL,
    "staff_id" character varying(50) NOT NULL,
    "full_name" character varying(100) NOT NULL,
    "name" character varying(100) NOT NULL,
    "email" character varying(100) NOT NULL,
    "phone" character varying(20),
    "department" character varying(50) DEFAULT 'General'::character varying,
    "role" character varying(50) NOT NULL,
    "status" character varying(20) DEFAULT 'Active'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "branch_staff_role_check" CHECK ((("role")::"text" = ANY ((ARRAY['Admission Manager'::character varying, 'Trainer'::character varying])::"text"[]))),
    CONSTRAINT "branch_staff_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['Active'::character varying, 'Inactive'::character varying])::"text"[])))
);


ALTER TABLE "public"."branch_staff" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."branch_staff_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."branch_staff_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."branch_staff_id_seq" OWNED BY "public"."branch_staff"."id";



CREATE TABLE IF NOT EXISTS "public"."calls" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "lead_id" integer,
    "type" character varying(30) DEFAULT 'Outgoing'::character varying,
    "outcome" character varying(50) DEFAULT 'Ringing'::character varying,
    "duration" character varying(20),
    "notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "calls_outcome_check" CHECK ((("outcome")::"text" = ANY ((ARRAY['Answered'::character varying, 'Missed'::character varying, 'No Answer'::character varying, 'Ringing'::character varying, 'Ringing / No Ans'::character varying])::"text"[]))),
    CONSTRAINT "calls_type_check" CHECK ((("type")::"text" = ANY ((ARRAY['Outgoing'::character varying, 'Incoming'::character varying])::"text"[])))
);


ALTER TABLE "public"."calls" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."cash_transactions" (
    "id" character varying(100) NOT NULL,
    "date" character varying(100) NOT NULL,
    "particulars" "text" NOT NULL,
    "receipt_amount" numeric,
    "payment_amount" numeric,
    "type" character varying(100) NOT NULL,
    "reference_type" character varying(100) NOT NULL,
    "reference_no" character varying(100) NOT NULL,
    "category" character varying(255),
    "chart_of_account" character varying(255),
    "remarks" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "cash_transactions_payment_amount_check" CHECK (("payment_amount" >= (0)::numeric)),
    CONSTRAINT "cash_transactions_receipt_amount_check" CHECK (("receipt_amount" >= (0)::numeric)),
    CONSTRAINT "cash_transactions_type_check" CHECK ((("type")::"text" = ANY ((ARRAY['Receipt'::character varying, 'Payment'::character varying])::"text"[])))
);


ALTER TABLE "public"."cash_transactions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."certificates" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "student_id" character varying(50),
    "title" character varying(255) NOT NULL,
    "issuer" character varying(255) NOT NULL,
    "category" character varying(100),
    "issued_date" character varying(50),
    "credential_id" character varying(100),
    "status" character varying(50) DEFAULT 'In Progress'::character varying,
    "logo_text" character varying(20),
    "logo_bg" character varying(100),
    "logo_color" character varying(50) DEFAULT 'font-extrabold'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."certificates" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."chats" (
    "id" character varying(100) NOT NULL,
    "name" character varying(100) NOT NULL,
    "role" character varying(100),
    "avatar" character varying(255),
    "avatar_bg" character varying(100) DEFAULT 'bg-indigo-100 text-indigo-700'::character varying,
    "last_message" "text",
    "time" character varying(50),
    "badge" integer DEFAULT 0,
    "status" character varying(20) DEFAULT 'offline'::character varying,
    "messages" "jsonb" DEFAULT '[]'::"jsonb",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."chats" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."conversation_members" (
    "conversation_id" "uuid" NOT NULL,
    "user_id" character varying(50) NOT NULL,
    "joined_at" timestamp with time zone DEFAULT "now"()
);

ALTER TABLE ONLY "public"."conversation_members" REPLICA IDENTITY FULL;


ALTER TABLE "public"."conversation_members" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."conversations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "type" character varying(50) DEFAULT 'direct'::character varying,
    "name" character varying(150),
    "created_by" character varying(50),
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "conversations_type_check" CHECK ((("type")::"text" = ANY ((ARRAY['direct'::character varying, 'group'::character varying])::"text"[])))
);

ALTER TABLE ONLY "public"."conversations" REPLICA IDENTITY FULL;


ALTER TABLE "public"."conversations" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."counsellors" (
    "id" integer NOT NULL,
    "name" character varying(100) NOT NULL,
    "leads" integer DEFAULT 0,
    "enquiries" integer DEFAULT 0,
    "applications" integer DEFAULT 0,
    "admissions" integer DEFAULT 0,
    "rate" character varying(10) DEFAULT '0.00%'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."counsellors" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."counsellors_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."counsellors_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."counsellors_id_seq" OWNED BY "public"."counsellors"."id";



CREATE TABLE IF NOT EXISTS "public"."departments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "institution_id" "uuid" NOT NULL,
    "name" character varying(150) NOT NULL,
    "code" character varying(50),
    "description" "text",
    "head_user_id" "uuid",
    "display_order" smallint DEFAULT 0 NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "deleted_at" timestamp with time zone,
    CONSTRAINT "chk_departments_display_order" CHECK (("display_order" >= 0))
);


ALTER TABLE "public"."departments" OWNER TO "postgres";


COMMENT ON TABLE "public"."departments" IS 'Departments belonging to an educational institution.';



COMMENT ON COLUMN "public"."departments"."id" IS 'Primary key of the department.';



COMMENT ON COLUMN "public"."departments"."institution_id" IS 'Institution that owns the department.';



COMMENT ON COLUMN "public"."departments"."name" IS 'Department name unique within the institution.';



COMMENT ON COLUMN "public"."departments"."code" IS 'Department code unique within the institution.';



COMMENT ON COLUMN "public"."departments"."description" IS 'Optional description of the department.';



COMMENT ON COLUMN "public"."departments"."head_user_id" IS 'Future reference to the department head. Foreign key added in 10_relationships.sql after users table exists.';



COMMENT ON COLUMN "public"."departments"."display_order" IS 'Display order used in administrative interfaces.';



COMMENT ON COLUMN "public"."departments"."is_active" IS 'Indicates whether the department is currently active.';



COMMENT ON COLUMN "public"."departments"."created_at" IS 'Timestamp when the department record was created.';



COMMENT ON COLUMN "public"."departments"."updated_at" IS 'Timestamp when the department record was last updated.';



COMMENT ON COLUMN "public"."departments"."deleted_at" IS 'Soft delete timestamp.';



CREATE TABLE IF NOT EXISTS "public"."email_campaigns" (
    "id" integer NOT NULL,
    "name" character varying(100) NOT NULL,
    "subject" character varying(255),
    "type" character varying(50) DEFAULT 'Promotional'::character varying,
    "audience" character varying(100),
    "audience_count" integer DEFAULT 0,
    "sent_date" character varying(50) DEFAULT '-'::character varying,
    "sent_time" character varying(50) DEFAULT '-'::character varying,
    "open_rate" numeric(5,2) DEFAULT 0.00,
    "open_count" integer DEFAULT 0,
    "click_rate" numeric(5,2) DEFAULT 0.00,
    "click_count" integer DEFAULT 0,
    "status" character varying(20) DEFAULT 'Draft'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."email_campaigns" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."email_campaigns_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."email_campaigns_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."email_campaigns_id_seq" OWNED BY "public"."email_campaigns"."id";



CREATE TABLE IF NOT EXISTS "public"."enquiries" (
    "id" integer NOT NULL,
    "name" character varying(100) NOT NULL,
    "email" character varying(100),
    "phone" character varying(20),
    "course" character varying(100),
    "source" character varying(50),
    "enquiry_date" "date" DEFAULT CURRENT_DATE,
    "counsellor" character varying(100),
    "status" character varying(50) DEFAULT 'New'::character varying,
    "priority" character varying(20) DEFAULT 'Medium'::character varying,
    "dob" character varying(50),
    "gender" character varying(20),
    "alt_phone" character varying(20),
    "address" "text",
    "city" character varying(50),
    "state" character varying(50),
    "country" character varying(50),
    "pincode" character varying(20),
    "batch" character varying(50),
    "admission_year" character varying(20) DEFAULT '2025-26'::character varying,
    "study_mode" character varying(50),
    "sub_source" character varying(50),
    "campaign" character varying(100),
    "referred_by" character varying(100),
    "follow_up_date" character varying(50),
    "notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "enquiries_priority_check" CHECK ((("priority")::"text" = ANY ((ARRAY['High'::character varying, 'Medium'::character varying, 'Low'::character varying])::"text"[])))
);


ALTER TABLE "public"."enquiries" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."enquiries_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."enquiries_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."enquiries_id_seq" OWNED BY "public"."enquiries"."id";



CREATE TABLE IF NOT EXISTS "public"."enrolled_courses" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "student_id" character varying(50),
    "course_id" character varying(50),
    "batch_id" character varying(50),
    "progress_percent" integer DEFAULT 0,
    "modules_completed" integer DEFAULT 0,
    "total_modules" integer DEFAULT 10,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "enrolled_courses_progress_percent_check" CHECK ((("progress_percent" >= 0) AND ("progress_percent" <= 100)))
);


ALTER TABLE "public"."enrolled_courses" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."expenses" (
    "id" character varying(100) NOT NULL,
    "expense_name" character varying(255) NOT NULL,
    "vendor" character varying(255) NOT NULL,
    "category" character varying(100) NOT NULL,
    "date" character varying(100) NOT NULL,
    "amount" numeric NOT NULL,
    "status" character varying(100) DEFAULT 'Pending'::character varying,
    "payment_mode" character varying(100) NOT NULL,
    "payment_account" character varying(255) NOT NULL,
    "ref_invoice_no" character varying(100),
    "bill_invoice_date" character varying(100),
    "due_date" character varying(100),
    "department" character varying(255),
    "cost_center" character varying(255),
    "project" character varying(255),
    "tags" "text",
    "notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "expenses_amount_check" CHECK (("amount" > (0)::numeric))
);


ALTER TABLE "public"."expenses" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."fee_collections" (
    "receipt" character varying(100) NOT NULL,
    "name" character varying(255) NOT NULL,
    "student_id" character varying(100) NOT NULL,
    "course" character varying(255) NOT NULL,
    "batch" character varying(255) NOT NULL,
    "invoice" character varying(100) NOT NULL,
    "mode" character varying(100) NOT NULL,
    "amount" numeric NOT NULL,
    "date" character varying(100) NOT NULL,
    "time" character varying(100) NOT NULL,
    "status" character varying(100) DEFAULT 'Received'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "fee_collections_amount_check" CHECK (("amount" > (0)::numeric))
);


ALTER TABLE "public"."fee_collections" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."fee_invoices" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "student_id" character varying(50),
    "invoice_number" character varying(100),
    "date" character varying(100) NOT NULL,
    "description" "text",
    "batch" character varying(255) NOT NULL,
    "due_date" character varying(100) NOT NULL,
    "amount" numeric NOT NULL,
    "paid" numeric DEFAULT 0,
    "balance" numeric NOT NULL,
    "status" character varying(30) DEFAULT 'Due Soon'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "fee_invoices_amount_check" CHECK (("amount" >= (0)::numeric)),
    CONSTRAINT "fee_invoices_balance_check" CHECK (("balance" >= (0)::numeric)),
    CONSTRAINT "fee_invoices_paid_check" CHECK (("paid" >= (0)::numeric)),
    CONSTRAINT "fee_invoices_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['Paid'::character varying, 'Due Soon'::character varying, 'Overdue'::character varying, 'Cancelled'::character varying])::"text"[])))
);


ALTER TABLE "public"."fee_invoices" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."feedback" (
    "id" integer NOT NULL,
    "student_id" character varying(50),
    "title" character varying(255) NOT NULL,
    "description" "text" NOT NULL,
    "category" character varying(100),
    "status" character varying(50) DEFAULT 'Under Review'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "feedback_category_check" CHECK ((("category")::"text" = ANY ((ARRAY['Course Content'::character varying, 'Instructor'::character varying, 'Support'::character varying, 'Platform'::character varying, 'Suggestion'::character varying])::"text"[])))
);


ALTER TABLE "public"."feedback" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."feedback_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."feedback_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."feedback_id_seq" OWNED BY "public"."feedback"."id";



CREATE TABLE IF NOT EXISTS "public"."follow_ups" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "lead_id" integer,
    "scheduled_at" timestamp with time zone DEFAULT ("now"() + '1 day'::interval) NOT NULL,
    "type" character varying(50) DEFAULT 'Call'::character varying,
    "status" character varying(30) DEFAULT 'Pending'::character varying,
    "remarks" "text",
    "assigned_to" character varying(100),
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "follow_ups_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['Pending'::character varying, 'Upcoming'::character varying, 'Completed'::character varying, 'Overdue'::character varying])::"text"[]))),
    CONSTRAINT "follow_ups_type_check" CHECK ((("type")::"text" = ANY ((ARRAY['Call'::character varying, 'WhatsApp'::character varying, 'Email'::character varying, 'Meeting'::character varying])::"text"[])))
);


ALTER TABLE "public"."follow_ups" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."institutes" (
    "id" integer NOT NULL,
    "name" character varying(255) NOT NULL,
    "code" character varying(100) NOT NULL,
    "contact_person" character varying(255),
    "plan_name" character varying(100) DEFAULT 'Standard'::character varying,
    "email" character varying(100),
    "phone" character varying(20),
    "status" character varying(50) DEFAULT 'Active'::character varying,
    "address" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "institutes_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['Active'::character varying, 'Pending'::character varying, 'Suspended'::character varying, 'Trial'::character varying])::"text"[])))
);


ALTER TABLE "public"."institutes" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."institutes_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."institutes_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."institutes_id_seq" OWNED BY "public"."institutes"."id";



CREATE TABLE IF NOT EXISTS "public"."institutions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" character varying(200) NOT NULL,
    "code" character varying(50),
    "email" character varying(320),
    "phone" character varying(20),
    "website" "text",
    "address_line_1" character varying(255),
    "address_line_2" character varying(255),
    "city" character varying(100),
    "state" character varying(100),
    "postal_code" character varying(20),
    "country" character varying(100),
    "logo_path" "text",
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "deleted_at" timestamp with time zone
);


ALTER TABLE "public"."institutions" OWNER TO "postgres";


COMMENT ON TABLE "public"."institutions" IS 'Educational institutions using the LMS platform.';



COMMENT ON COLUMN "public"."institutions"."id" IS 'Primary key of the institution.';



COMMENT ON COLUMN "public"."institutions"."name" IS 'Official name of the institution.';



COMMENT ON COLUMN "public"."institutions"."code" IS 'Unique institution code used internally or externally.';



COMMENT ON COLUMN "public"."institutions"."email" IS 'Primary contact email of the institution.';



COMMENT ON COLUMN "public"."institutions"."phone" IS 'Primary contact phone number.';



COMMENT ON COLUMN "public"."institutions"."website" IS 'Official website URL of the institution.';



COMMENT ON COLUMN "public"."institutions"."address_line_1" IS 'Primary address line.';



COMMENT ON COLUMN "public"."institutions"."address_line_2" IS 'Secondary address line.';



COMMENT ON COLUMN "public"."institutions"."city" IS 'City where the institution is located.';



COMMENT ON COLUMN "public"."institutions"."state" IS 'State or province.';



COMMENT ON COLUMN "public"."institutions"."postal_code" IS 'ZIP or postal code.';



COMMENT ON COLUMN "public"."institutions"."country" IS 'Country of the institution.';



COMMENT ON COLUMN "public"."institutions"."logo_path" IS 'Relative path of the institution logo stored in the Supabase Storage bucket.';



COMMENT ON COLUMN "public"."institutions"."is_active" IS 'Indicates whether the institution is currently active.';



COMMENT ON COLUMN "public"."institutions"."created_at" IS 'Timestamp when the institution record was created.';



COMMENT ON COLUMN "public"."institutions"."updated_at" IS 'Timestamp when the institution record was last updated.';



COMMENT ON COLUMN "public"."institutions"."deleted_at" IS 'Soft delete timestamp.';



CREATE TABLE IF NOT EXISTS "public"."internships" (
    "id" integer NOT NULL,
    "company_name" character varying(100) NOT NULL,
    "logo_color" character varying(100) DEFAULT 'bg-blue-50 text-blue-700'::character varying,
    "role" character varying(100),
    "type" character varying(50) DEFAULT 'On-site'::character varying,
    "stipend" character varying(100),
    "duration" character varying(50),
    "last_date_apply" character varying(50),
    "days_left" integer DEFAULT 0,
    "eligible_students" integer DEFAULT 0,
    "applications" integer DEFAULT 0,
    "status" character varying(20) DEFAULT 'Active'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."internships" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."internships_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."internships_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."internships_id_seq" OWNED BY "public"."internships"."id";



CREATE TABLE IF NOT EXISTS "public"."invoices" (
    "id" character varying(100) NOT NULL,
    "name" character varying(255) NOT NULL,
    "roll" character varying(100) NOT NULL,
    "course" character varying(255) NOT NULL,
    "batch" character varying(255) NOT NULL,
    "date" character varying(100) NOT NULL,
    "due_date" character varying(100) NOT NULL,
    "amount" numeric NOT NULL,
    "paid" numeric DEFAULT 0,
    "status" character varying(100) DEFAULT 'Pending'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "chk_paid_limit" CHECK (("paid" <= "amount")),
    CONSTRAINT "invoices_amount_check" CHECK (("amount" >= (0)::numeric)),
    CONSTRAINT "invoices_paid_check" CHECK (("paid" >= (0)::numeric))
);


ALTER TABLE "public"."invoices" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."journal_entries" (
    "id" character varying(100) NOT NULL,
    "date" character varying(100) NOT NULL,
    "reference" character varying(100) DEFAULT '—'::character varying,
    "description" "text" NOT NULL,
    "debit" numeric NOT NULL,
    "credit" numeric NOT NULL,
    "status" character varying(100) DEFAULT 'Balanced'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "journal_entries_credit_check" CHECK (("credit" >= (0)::numeric)),
    CONSTRAINT "journal_entries_debit_check" CHECK (("debit" >= (0)::numeric))
);


ALTER TABLE "public"."journal_entries" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."leads" (
    "id" integer NOT NULL,
    "name" character varying(100) NOT NULL,
    "email" character varying(100),
    "phone" character varying(20),
    "course" character varying(100),
    "source" character varying(50),
    "status" character varying(50) DEFAULT 'New Leads'::character varying,
    "counsellor" character varying(100) DEFAULT 'Neha Sharma'::character varying,
    "dob" character varying(50),
    "gender" character varying(20),
    "alt_phone" character varying(20),
    "address" "text",
    "city" character varying(50),
    "state" character varying(50),
    "country" character varying(50),
    "pincode" character varying(20),
    "batch" character varying(50),
    "score" character varying(20),
    "hear_about_us" character varying(100),
    "preferred_contact_time" character varying(50),
    "next_follow_up_date" character varying(50),
    "notes" "text",
    "last_contact" character varying(50) DEFAULT 'Just now'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "leads_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['New Leads'::character varying, 'Contacted'::character varying, 'Interested'::character varying, 'Not interested'::character varying, 'Follow up'::character varying, 'Converted'::character varying])::"text"[])))
);


ALTER TABLE "public"."leads" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."leads_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."leads_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."leads_id_seq" OWNED BY "public"."leads"."id";



CREATE TABLE IF NOT EXISTS "public"."message_status" (
    "message_id" "uuid" NOT NULL,
    "user_id" character varying(50) NOT NULL,
    "status" character varying(20) DEFAULT 'sent'::character varying,
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "message_status_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['sent'::character varying, 'delivered'::character varying, 'seen'::character varying])::"text"[])))
);

ALTER TABLE ONLY "public"."message_status" REPLICA IDENTITY FULL;


ALTER TABLE "public"."message_status" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."messages" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "conversation_id" "uuid",
    "sender_id" character varying(50),
    "message" "text",
    "message_type" character varying(50) DEFAULT 'text'::character varying,
    "attachment_url" "text",
    "edited_at" timestamp with time zone,
    "deleted" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "messages_message_type_check" CHECK ((("message_type")::"text" = ANY ((ARRAY['text'::character varying, 'image'::character varying, 'pdf'::character varying, 'document'::character varying])::"text"[])))
);

ALTER TABLE ONLY "public"."messages" REPLICA IDENTITY FULL;


ALTER TABLE "public"."messages" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."placements" (
    "id" integer NOT NULL,
    "student_id" character varying(50),
    "company" character varying(100) NOT NULL,
    "role" character varying(100),
    "status" character varying(50),
    "location" character varying(150),
    "applied_date" character varying(50),
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "placements_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['Applied'::character varying, 'Shortlisted'::character varying, 'Interview'::character varying, 'Offered'::character varying, 'Rejected'::character varying])::"text"[])))
);


ALTER TABLE "public"."placements" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."placements_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."placements_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."placements_id_seq" OWNED BY "public"."placements"."id";



CREATE TABLE IF NOT EXISTS "public"."refunds" (
    "id" character varying(100) NOT NULL,
    "student_name" character varying(255) NOT NULL,
    "roll_no" character varying(100) NOT NULL,
    "invoice_no" character varying(100) NOT NULL,
    "date" character varying(100) NOT NULL,
    "time" character varying(100) NOT NULL,
    "type" character varying(100) NOT NULL,
    "amount" numeric NOT NULL,
    "status" character varying(100) DEFAULT 'Pending'::character varying,
    "refund_to" character varying(255) NOT NULL,
    "account_detail" character varying(255) NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "refunds_amount_check" CHECK (("amount" > (0)::numeric))
);


ALTER TABLE "public"."refunds" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."role_permissions" (
    "id" integer NOT NULL,
    "role" character varying(50) NOT NULL,
    "leads" boolean DEFAULT false,
    "enquiries" boolean DEFAULT false,
    "follow_ups" boolean DEFAULT false,
    "admissions" boolean DEFAULT false,
    "telecallers" boolean DEFAULT false,
    "users" boolean DEFAULT false,
    "settings" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."role_permissions" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."role_permissions_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."role_permissions_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."role_permissions_id_seq" OWNED BY "public"."role_permissions"."id";



CREATE TABLE IF NOT EXISTS "public"."roles" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "public"."role_name" NOT NULL,
    "display_name" character varying(100) NOT NULL,
    "description" "text",
    "is_system" boolean DEFAULT true NOT NULL,
    "display_order" smallint DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "chk_roles_display_order" CHECK (("display_order" >= 0))
);


ALTER TABLE "public"."roles" OWNER TO "postgres";


COMMENT ON TABLE "public"."roles" IS 'Master reference table containing all application authorization roles.';



COMMENT ON COLUMN "public"."roles"."id" IS 'Primary key of the role.';



COMMENT ON COLUMN "public"."roles"."name" IS 'Immutable application role identifier stored using the role_name ENUM.';



COMMENT ON COLUMN "public"."roles"."display_name" IS 'Human-readable role name displayed throughout the application.';



COMMENT ON COLUMN "public"."roles"."description" IS 'Optional description explaining the business purpose of the role.';



COMMENT ON COLUMN "public"."roles"."is_system" IS 'Indicates whether this role is a built-in system role that should not normally be deleted.';



COMMENT ON COLUMN "public"."roles"."display_order" IS 'Display order used when listing roles in administrative interfaces.';



COMMENT ON COLUMN "public"."roles"."created_at" IS 'Timestamp when the role record was created.';



COMMENT ON COLUMN "public"."roles"."updated_at" IS 'Timestamp when the role record was last updated.';



CREATE TABLE IF NOT EXISTS "public"."saved_reports" (
    "id" integer NOT NULL,
    "name" character varying(255) NOT NULL,
    "description" "text",
    "category" character varying(100) DEFAULT 'Financial'::character varying,
    "report_type" character varying(100) DEFAULT 'Summary'::character varying,
    "selected_modules" "jsonb",
    "selected_fields" "jsonb",
    "aggregation" character varying(100),
    "filters" "jsonb",
    "layout" character varying(50),
    "export_format" character varying(30),
    "schedule_report" boolean DEFAULT false,
    "schedule_frequency" character varying(50),
    "created_by" character varying(100),
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."saved_reports" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."saved_reports_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."saved_reports_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."saved_reports_id_seq" OWNED BY "public"."saved_reports"."id";



CREATE TABLE IF NOT EXISTS "public"."script_templates" (
    "id" integer NOT NULL,
    "title" character varying(255) NOT NULL,
    "description" "text",
    "type" character varying(100),
    "category" character varying(100),
    "lang" character varying(50) DEFAULT 'English'::character varying,
    "status" character varying(50) DEFAULT 'Active'::character varying,
    "usage_count" integer DEFAULT 0,
    "opening" "text",
    "body" "text",
    "closing" "text",
    "duration" character varying(50),
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "script_templates_type_check" CHECK ((("type")::"text" = ANY ((ARRAY['Call Script'::character varying, 'Message Template'::character varying])::"text"[])))
);


ALTER TABLE "public"."script_templates" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."script_templates_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."script_templates_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."script_templates_id_seq" OWNED BY "public"."script_templates"."id";



CREATE TABLE IF NOT EXISTS "public"."staff" (
    "id" integer NOT NULL,
    "staff_id" character varying(50) NOT NULL,
    "name" character varying(100) NOT NULL,
    "full_name" character varying(150),
    "email" character varying(100) NOT NULL,
    "department" character varying(100),
    "role" character varying(100),
    "status" character varying(50) DEFAULT 'Active'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "staff_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['Active'::character varying, 'Inactive'::character varying, 'Suspended'::character varying])::"text"[])))
);


ALTER TABLE "public"."staff" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."staff_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."staff_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."staff_id_seq" OWNED BY "public"."staff"."id";



CREATE TABLE IF NOT EXISTS "public"."students" (
    "id" integer NOT NULL,
    "name" character varying(100) NOT NULL,
    "username" character varying(50) NOT NULL,
    "course" character varying(100),
    "batch" character varying(50),
    "status" character varying(20) DEFAULT 'Active'::character varying,
    "phone" character varying(20),
    "avatar_url" "text",
    "fees_progress" character varying(100) DEFAULT 'Fully Paid'::character varying,
    "admission_date" character varying(50),
    "email" character varying(100),
    "dob" character varying(50),
    "gender" character varying(20),
    "city" character varying(50),
    "pincode" character varying(20),
    "state" character varying(50),
    "country" character varying(50),
    "address" "text",
    "referral_source" character varying(100),
    "contact_time" character varying(50),
    "notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "students_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['Active'::character varying, 'Inactive'::character varying, 'Suspended'::character varying])::"text"[])))
);


ALTER TABLE "public"."students" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."students_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."students_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."students_id_seq" OWNED BY "public"."students"."id";



CREATE TABLE IF NOT EXISTS "public"."study_materials" (
    "id" integer NOT NULL,
    "title" character varying(255) NOT NULL,
    "subject" character varying(255),
    "course" character varying(255),
    "batch" character varying(100),
    "type" character varying(20),
    "uploaded_by" character varying(100),
    "upload_date" character varying(50),
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "study_materials_type_check" CHECK ((("type")::"text" = ANY ((ARRAY['PDF'::character varying, 'PPT'::character varying, 'Video'::character varying, 'DOC'::character varying, 'ZIP'::character varying])::"text"[])))
);


ALTER TABLE "public"."study_materials" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."study_materials_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."study_materials_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."study_materials_id_seq" OWNED BY "public"."study_materials"."id";



CREATE TABLE IF NOT EXISTS "public"."subscriptions" (
    "id" integer NOT NULL,
    "institute_id" integer,
    "institute_name" character varying(255),
    "institute_code" character varying(100),
    "plan_name" character varying(100) NOT NULL,
    "billing_cycle" character varying(50),
    "status" character varying(30) DEFAULT 'Active'::character varying,
    "start_date" timestamp with time zone NOT NULL,
    "next_billing_date" timestamp with time zone NOT NULL,
    "amount" numeric NOT NULL,
    "total_amount" numeric,
    "payment_method" character varying(100),
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "subscriptions_amount_check" CHECK (("amount" >= (0)::numeric)),
    CONSTRAINT "subscriptions_billing_cycle_check" CHECK ((("billing_cycle")::"text" = ANY ((ARRAY['Monthly'::character varying, 'Yearly'::character varying])::"text"[]))),
    CONSTRAINT "subscriptions_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['Active'::character varying, 'Pending'::character varying, 'Cancelled'::character varying, 'Overdue'::character varying])::"text"[]))),
    CONSTRAINT "subscriptions_total_amount_check" CHECK (("total_amount" >= (0)::numeric))
);


ALTER TABLE "public"."subscriptions" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."subscriptions_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."subscriptions_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."subscriptions_id_seq" OWNED BY "public"."subscriptions"."id";



CREATE TABLE IF NOT EXISTS "public"."support_tickets" (
    "id" integer NOT NULL,
    "student_id" character varying(50),
    "ticket_number" character varying(20) NOT NULL,
    "subject" character varying(255) NOT NULL,
    "description" "text" NOT NULL,
    "category" character varying(100),
    "priority" character varying(20),
    "status" character varying(30) DEFAULT 'Open'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "support_tickets_priority_check" CHECK ((("priority")::"text" = ANY ((ARRAY['High'::character varying, 'Medium'::character varying, 'Low'::character varying])::"text"[]))),
    CONSTRAINT "support_tickets_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['Open'::character varying, 'In Progress'::character varying, 'Resolved'::character varying, 'Closed'::character varying])::"text"[])))
);


ALTER TABLE "public"."support_tickets" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."support_tickets_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."support_tickets_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."support_tickets_id_seq" OWNED BY "public"."support_tickets"."id";



CREATE TABLE IF NOT EXISTS "public"."system_logs" (
    "id" integer NOT NULL,
    "timestamp" timestamp with time zone DEFAULT "now"(),
    "user_name" character varying(100) NOT NULL,
    "user_email" character varying(100) NOT NULL,
    "module" character varying(100) NOT NULL,
    "action" character varying(100) NOT NULL,
    "action_status" character varying(50) NOT NULL,
    "details" "text",
    "ip_address" character varying(50),
    "log_level" character varying(20) DEFAULT 'Info'::character varying,
    CONSTRAINT "system_logs_log_level_check" CHECK ((("log_level")::"text" = ANY ((ARRAY['Info'::character varying, 'Warning'::character varying, 'Error'::character varying, 'Critical'::character varying])::"text"[])))
);


ALTER TABLE "public"."system_logs" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."system_logs_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."system_logs_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."system_logs_id_seq" OWNED BY "public"."system_logs"."id";



CREATE TABLE IF NOT EXISTS "public"."tasks" (
    "id" integer NOT NULL,
    "text" "text" NOT NULL,
    "type" character varying(50) DEFAULT 'General'::character varying,
    "completed" boolean DEFAULT false,
    "due_date" character varying(50) DEFAULT 'Today'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."tasks" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."tasks_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."tasks_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."tasks_id_seq" OWNED BY "public"."tasks"."id";



CREATE TABLE IF NOT EXISTS "public"."telecallers" (
    "id" integer NOT NULL,
    "name" character varying(100) NOT NULL,
    "phone" character varying(20),
    "email" character varying(100),
    "avatar" character varying(255),
    "zone" character varying(50) DEFAULT 'North Zone'::character varying,
    "team" character varying(50) DEFAULT 'Team A'::character varying,
    "calls_this_week" integer DEFAULT 0,
    "connected_calls" integer DEFAULT 0,
    "connected_rate" numeric(5,2) DEFAULT 0.00,
    "leads" integer DEFAULT 0,
    "conversion_rate" numeric(5,2) DEFAULT 0.00,
    "status" character varying(20) DEFAULT 'Active'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."telecallers" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."telecallers_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."telecallers_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."telecallers_id_seq" OWNED BY "public"."telecallers"."id";



CREATE TABLE IF NOT EXISTS "public"."transactions" (
    "id" integer NOT NULL,
    "invoice_id" character varying(100) NOT NULL,
    "institute_name" character varying(255) NOT NULL,
    "institute_id" integer,
    "plan_name" character varying(100) NOT NULL,
    "amount" numeric NOT NULL,
    "payment_method" character varying(100),
    "status" character varying(50) DEFAULT 'Paid'::character varying,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "transactions_amount_check" CHECK (("amount" >= (0)::numeric)),
    CONSTRAINT "transactions_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['Paid'::character varying, 'Failed'::character varying, 'Refunded'::character varying, 'Success'::character varying])::"text"[])))
);


ALTER TABLE "public"."transactions" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."transactions_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."transactions_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."transactions_id_seq" OWNED BY "public"."transactions"."id";



CREATE TABLE IF NOT EXISTS "public"."typing_status" (
    "conversation_id" "uuid" NOT NULL,
    "user_id" character varying(50) NOT NULL,
    "is_typing" boolean DEFAULT false,
    "updated_at" timestamp with time zone DEFAULT "now"()
);

ALTER TABLE ONLY "public"."typing_status" REPLICA IDENTITY FULL;


ALTER TABLE "public"."typing_status" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."user_presence" (
    "user_id" character varying(50) NOT NULL,
    "status" character varying(20) DEFAULT 'offline'::character varying,
    "last_seen" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "user_presence_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['online'::character varying, 'offline'::character varying])::"text"[])))
);

ALTER TABLE ONLY "public"."user_presence" REPLICA IDENTITY FULL;


ALTER TABLE "public"."user_presence" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."users" (
    "id" character varying(50) NOT NULL,
    "name" character varying(100) NOT NULL,
    "email" character varying(100) NOT NULL,
    "phone" character varying(20),
    "role" character varying(50) DEFAULT 'Counsellor'::character varying,
    "department" character varying(50) DEFAULT 'Admissions'::character varying,
    "status" character varying(20) DEFAULT 'Active'::character varying,
    "last_login" character varying(50) DEFAULT 'Never'::character varying,
    "avatar" "text",
    "date_of_joining" character varying(50),
    "campus" character varying(50) DEFAULT 'Main Campus'::character varying,
    "access_level" character varying(50) DEFAULT 'Custom Access'::character varying,
    "program_access" character varying(100) DEFAULT 'All Programs'::character varying,
    "last_seen" timestamp with time zone DEFAULT "now"(),
    "created_by_id" character varying(50),
    "reporting_to_id" character varying(50),
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "users_role_check" CHECK ((("role")::"text" = ANY ((ARRAY['Super Admin'::character varying, 'Institute Owner'::character varying, 'Institute Admin'::character varying, 'Branch Manager'::character varying, 'Accountant'::character varying, 'Admission Manager'::character varying, 'Trainer'::character varying, 'Telecaller'::character varying, 'Student'::character varying])::"text"[]))),
    CONSTRAINT "users_status_check" CHECK ((("status")::"text" = ANY ((ARRAY['Active'::character varying, 'Inactive'::character varying, 'Out of Office'::character varying])::"text"[])))
);


ALTER TABLE "public"."users" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."whatsapp_chats" (
    "id" integer NOT NULL,
    "name" character varying(100),
    "avatar" character varying(255),
    "last_msg" "text",
    "time" character varying(50),
    "unread" boolean DEFAULT false,
    "phone" character varying(20),
    "messages" "jsonb" DEFAULT '[]'::"jsonb",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."whatsapp_chats" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."whatsapp_chats_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."whatsapp_chats_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."whatsapp_chats_id_seq" OWNED BY "public"."whatsapp_chats"."id";



ALTER TABLE ONLY "public"."activities" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."activities_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."admission_settings" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."admission_settings_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."admissions" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."admissions_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."announcements" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."announcements_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."attendance_records" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."attendance_records_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."branch_staff" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."branch_staff_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."counsellors" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."counsellors_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."email_campaigns" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."email_campaigns_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."enquiries" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."enquiries_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."feedback" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."feedback_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."institutes" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."institutes_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."internships" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."internships_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."leads" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."leads_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."placements" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."placements_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."role_permissions" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."role_permissions_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."saved_reports" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."saved_reports_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."script_templates" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."script_templates_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."staff" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."staff_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."students" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."students_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."study_materials" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."study_materials_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."subscriptions" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."subscriptions_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."support_tickets" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."support_tickets_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."system_logs" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."system_logs_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."tasks" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."tasks_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."telecallers" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."telecallers_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."transactions" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."transactions_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."whatsapp_chats" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."whatsapp_chats_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."activities"
    ADD CONSTRAINT "activities_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."adjustments"
    ADD CONSTRAINT "adjustments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."admission_settings"
    ADD CONSTRAINT "admission_settings_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."admissions"
    ADD CONSTRAINT "admissions_adm_no_key" UNIQUE ("adm_no");



ALTER TABLE ONLY "public"."admissions"
    ADD CONSTRAINT "admissions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."announcements"
    ADD CONSTRAINT "announcements_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."assignments"
    ADD CONSTRAINT "assignments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."attendance_records"
    ADD CONSTRAINT "attendance_records_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."bank_accounts"
    ADD CONSTRAINT "bank_accounts_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."batches"
    ADD CONSTRAINT "batches_code_key" UNIQUE ("code");



ALTER TABLE ONLY "public"."batches"
    ADD CONSTRAINT "batches_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."branch_managed_users"
    ADD CONSTRAINT "branch_managed_users_email_key" UNIQUE ("email");



ALTER TABLE ONLY "public"."branch_managed_users"
    ADD CONSTRAINT "branch_managed_users_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."branch_staff"
    ADD CONSTRAINT "branch_staff_email_key" UNIQUE ("email");



ALTER TABLE ONLY "public"."branch_staff"
    ADD CONSTRAINT "branch_staff_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."branch_staff"
    ADD CONSTRAINT "branch_staff_staff_id_key" UNIQUE ("staff_id");



ALTER TABLE ONLY "public"."calls"
    ADD CONSTRAINT "calls_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."cash_transactions"
    ADD CONSTRAINT "cash_transactions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."certificates"
    ADD CONSTRAINT "certificates_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."chats"
    ADD CONSTRAINT "chats_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."conversation_members"
    ADD CONSTRAINT "conversation_members_pkey" PRIMARY KEY ("conversation_id", "user_id");



ALTER TABLE ONLY "public"."conversations"
    ADD CONSTRAINT "conversations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."counsellors"
    ADD CONSTRAINT "counsellors_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."departments"
    ADD CONSTRAINT "departments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."email_campaigns"
    ADD CONSTRAINT "email_campaigns_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."enquiries"
    ADD CONSTRAINT "enquiries_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."enrolled_courses"
    ADD CONSTRAINT "enrolled_courses_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."expenses"
    ADD CONSTRAINT "expenses_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."fee_collections"
    ADD CONSTRAINT "fee_collections_pkey" PRIMARY KEY ("receipt");



ALTER TABLE ONLY "public"."fee_invoices"
    ADD CONSTRAINT "fee_invoices_invoice_number_key" UNIQUE ("invoice_number");



ALTER TABLE ONLY "public"."fee_invoices"
    ADD CONSTRAINT "fee_invoices_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."feedback"
    ADD CONSTRAINT "feedback_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."follow_ups"
    ADD CONSTRAINT "follow_ups_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."institutes"
    ADD CONSTRAINT "institutes_code_key" UNIQUE ("code");



ALTER TABLE ONLY "public"."institutes"
    ADD CONSTRAINT "institutes_email_key" UNIQUE ("email");



ALTER TABLE ONLY "public"."institutes"
    ADD CONSTRAINT "institutes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."institutions"
    ADD CONSTRAINT "institutions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."internships"
    ADD CONSTRAINT "internships_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."invoices"
    ADD CONSTRAINT "invoices_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."journal_entries"
    ADD CONSTRAINT "journal_entries_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."leads"
    ADD CONSTRAINT "leads_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."message_status"
    ADD CONSTRAINT "message_status_pkey" PRIMARY KEY ("message_id", "user_id");



ALTER TABLE ONLY "public"."messages"
    ADD CONSTRAINT "messages_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."placements"
    ADD CONSTRAINT "placements_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."refunds"
    ADD CONSTRAINT "refunds_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."role_permissions"
    ADD CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."role_permissions"
    ADD CONSTRAINT "role_permissions_role_key" UNIQUE ("role");



ALTER TABLE ONLY "public"."roles"
    ADD CONSTRAINT "roles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."saved_reports"
    ADD CONSTRAINT "saved_reports_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."script_templates"
    ADD CONSTRAINT "script_templates_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."staff"
    ADD CONSTRAINT "staff_email_key" UNIQUE ("email");



ALTER TABLE ONLY "public"."staff"
    ADD CONSTRAINT "staff_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."staff"
    ADD CONSTRAINT "staff_staff_id_key" UNIQUE ("staff_id");



ALTER TABLE ONLY "public"."students"
    ADD CONSTRAINT "students_email_key" UNIQUE ("email");



ALTER TABLE ONLY "public"."students"
    ADD CONSTRAINT "students_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."students"
    ADD CONSTRAINT "students_username_key" UNIQUE ("username");



ALTER TABLE ONLY "public"."study_materials"
    ADD CONSTRAINT "study_materials_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."subscriptions"
    ADD CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."support_tickets"
    ADD CONSTRAINT "support_tickets_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."support_tickets"
    ADD CONSTRAINT "support_tickets_ticket_number_key" UNIQUE ("ticket_number");



ALTER TABLE ONLY "public"."system_logs"
    ADD CONSTRAINT "system_logs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."tasks"
    ADD CONSTRAINT "tasks_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."telecallers"
    ADD CONSTRAINT "telecallers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."transactions"
    ADD CONSTRAINT "transactions_invoice_id_key" UNIQUE ("invoice_id");



ALTER TABLE ONLY "public"."transactions"
    ADD CONSTRAINT "transactions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."typing_status"
    ADD CONSTRAINT "typing_status_pkey" PRIMARY KEY ("conversation_id", "user_id");



ALTER TABLE ONLY "public"."departments"
    ADD CONSTRAINT "uq_departments_institution_code" UNIQUE ("institution_id", "code");



ALTER TABLE ONLY "public"."departments"
    ADD CONSTRAINT "uq_departments_institution_name" UNIQUE ("institution_id", "name");



ALTER TABLE ONLY "public"."institutions"
    ADD CONSTRAINT "uq_institutions_code" UNIQUE ("code");



ALTER TABLE ONLY "public"."roles"
    ADD CONSTRAINT "uq_roles_display_name" UNIQUE ("display_name");



ALTER TABLE ONLY "public"."roles"
    ADD CONSTRAINT "uq_roles_name" UNIQUE ("name");



ALTER TABLE ONLY "public"."user_presence"
    ADD CONSTRAINT "user_presence_pkey" PRIMARY KEY ("user_id");



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "users_email_key" UNIQUE ("email");



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "users_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."whatsapp_chats"
    ADD CONSTRAINT "whatsapp_chats_pkey" PRIMARY KEY ("id");



CREATE INDEX "idx_assignments_student" ON "public"."assignments" USING "btree" ("student_id");



CREATE INDEX "idx_branch_staff_role" ON "public"."branch_staff" USING "btree" ("role");



CREATE INDEX "idx_branch_users_email" ON "public"."branch_managed_users" USING "btree" ("email");



CREATE INDEX "idx_branch_users_role" ON "public"."branch_managed_users" USING "btree" ("role");



CREATE INDEX "idx_calls_lead" ON "public"."calls" USING "btree" ("lead_id");



CREATE INDEX "idx_conversation_members_user" ON "public"."conversation_members" USING "btree" ("user_id");



CREATE INDEX "idx_enrolled_courses_student" ON "public"."enrolled_courses" USING "btree" ("student_id");



CREATE INDEX "idx_fee_invoices_student" ON "public"."fee_invoices" USING "btree" ("student_id");



CREATE INDEX "idx_follow_ups_lead" ON "public"."follow_ups" USING "btree" ("lead_id");



CREATE INDEX "idx_leads_status" ON "public"."leads" USING "btree" ("status");



CREATE INDEX "idx_messages_conversation" ON "public"."messages" USING "btree" ("conversation_id");



CREATE INDEX "idx_saved_reports_creator" ON "public"."saved_reports" USING "btree" ("created_by");



CREATE INDEX "idx_support_tickets_student" ON "public"."support_tickets" USING "btree" ("student_id");



CREATE INDEX "idx_system_logs_module" ON "public"."system_logs" USING "btree" ("module");



CREATE INDEX "idx_users_created_by" ON "public"."users" USING "btree" ("created_by_id");



CREATE INDEX "idx_users_email" ON "public"."users" USING "btree" ("email");



CREATE INDEX "idx_users_reporting_to" ON "public"."users" USING "btree" ("reporting_to_id");



CREATE INDEX "idx_users_role" ON "public"."users" USING "btree" ("role");



ALTER TABLE ONLY "public"."assignments"
    ADD CONSTRAINT "assignments_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "public"."students"("username") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."attendance_records"
    ADD CONSTRAINT "attendance_records_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "public"."students"("username") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."calls"
    ADD CONSTRAINT "calls_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."certificates"
    ADD CONSTRAINT "certificates_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "public"."students"("username") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."conversation_members"
    ADD CONSTRAINT "conversation_members_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "public"."conversations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."enrolled_courses"
    ADD CONSTRAINT "enrolled_courses_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."enrolled_courses"
    ADD CONSTRAINT "enrolled_courses_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "public"."students"("username") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."fee_invoices"
    ADD CONSTRAINT "fee_invoices_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "public"."students"("username") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."feedback"
    ADD CONSTRAINT "feedback_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "public"."students"("username") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."departments"
    ADD CONSTRAINT "fk_departments_institution" FOREIGN KEY ("institution_id") REFERENCES "public"."institutions"("id") ON UPDATE CASCADE ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."follow_ups"
    ADD CONSTRAINT "follow_ups_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."message_status"
    ADD CONSTRAINT "message_status_message_id_fkey" FOREIGN KEY ("message_id") REFERENCES "public"."messages"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."message_status"
    ADD CONSTRAINT "message_status_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."messages"
    ADD CONSTRAINT "messages_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "public"."conversations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."placements"
    ADD CONSTRAINT "placements_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "public"."students"("username") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."subscriptions"
    ADD CONSTRAINT "subscriptions_institute_id_fkey" FOREIGN KEY ("institute_id") REFERENCES "public"."institutes"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."support_tickets"
    ADD CONSTRAINT "support_tickets_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "public"."students"("username") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."transactions"
    ADD CONSTRAINT "transactions_institute_id_fkey" FOREIGN KEY ("institute_id") REFERENCES "public"."institutes"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."typing_status"
    ADD CONSTRAINT "typing_status_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "public"."conversations"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."typing_status"
    ADD CONSTRAINT "typing_status_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_presence"
    ADD CONSTRAINT "user_presence_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "users_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "users_reporting_to_id_fkey" FOREIGN KEY ("reporting_to_id") REFERENCES "public"."users"("id") ON DELETE SET NULL;



ALTER TABLE "public"."conversation_members" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."conversations" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "insert_conversations" ON "public"."conversations" FOR INSERT WITH CHECK (true);



CREATE POLICY "insert_members" ON "public"."conversation_members" FOR INSERT WITH CHECK (true);



CREATE POLICY "insert_message_status" ON "public"."message_status" FOR INSERT WITH CHECK (true);



CREATE POLICY "insert_messages" ON "public"."messages" FOR INSERT WITH CHECK (true);



CREATE POLICY "insert_presence" ON "public"."user_presence" FOR INSERT WITH CHECK (true);



CREATE POLICY "insert_typing" ON "public"."typing_status" FOR INSERT WITH CHECK (true);



ALTER TABLE "public"."message_status" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."messages" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "select_conversations" ON "public"."conversations" FOR SELECT USING (true);



CREATE POLICY "select_members" ON "public"."conversation_members" FOR SELECT USING (true);



CREATE POLICY "select_message_status" ON "public"."message_status" FOR SELECT USING (true);



CREATE POLICY "select_messages" ON "public"."messages" FOR SELECT USING (true);



CREATE POLICY "select_presence" ON "public"."user_presence" FOR SELECT USING (true);



CREATE POLICY "select_typing" ON "public"."typing_status" FOR SELECT USING (true);



ALTER TABLE "public"."typing_status" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "update_message_status" ON "public"."message_status" FOR UPDATE USING (true);



CREATE POLICY "update_messages" ON "public"."messages" FOR UPDATE USING (true);



CREATE POLICY "update_presence" ON "public"."user_presence" FOR UPDATE USING (true);



CREATE POLICY "update_typing" ON "public"."typing_status" FOR UPDATE USING (true);



ALTER TABLE "public"."user_presence" ENABLE ROW LEVEL SECURITY;




ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";






ALTER PUBLICATION "supabase_realtime" ADD TABLE ONLY "public"."conversation_members";



ALTER PUBLICATION "supabase_realtime" ADD TABLE ONLY "public"."conversations";



ALTER PUBLICATION "supabase_realtime" ADD TABLE ONLY "public"."message_status";



ALTER PUBLICATION "supabase_realtime" ADD TABLE ONLY "public"."messages";



ALTER PUBLICATION "supabase_realtime" ADD TABLE ONLY "public"."typing_status";



ALTER PUBLICATION "supabase_realtime" ADD TABLE ONLY "public"."user_presence";



REVOKE USAGE ON SCHEMA "public" FROM PUBLIC;
GRANT ALL ON SCHEMA "public" TO "anon";
GRANT ALL ON SCHEMA "public" TO "authenticated";
GRANT ALL ON SCHEMA "public" TO "service_role";





































































































































































GRANT ALL ON TABLE "public"."activities" TO "anon";
GRANT ALL ON TABLE "public"."activities" TO "authenticated";
GRANT ALL ON TABLE "public"."activities" TO "service_role";



GRANT ALL ON SEQUENCE "public"."activities_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."activities_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."activities_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."adjustments" TO "anon";
GRANT ALL ON TABLE "public"."adjustments" TO "authenticated";
GRANT ALL ON TABLE "public"."adjustments" TO "service_role";



GRANT ALL ON TABLE "public"."admission_settings" TO "anon";
GRANT ALL ON TABLE "public"."admission_settings" TO "authenticated";
GRANT ALL ON TABLE "public"."admission_settings" TO "service_role";



GRANT ALL ON SEQUENCE "public"."admission_settings_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."admission_settings_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."admission_settings_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."admissions" TO "anon";
GRANT ALL ON TABLE "public"."admissions" TO "authenticated";
GRANT ALL ON TABLE "public"."admissions" TO "service_role";



GRANT ALL ON SEQUENCE "public"."admissions_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."admissions_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."admissions_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."announcements" TO "anon";
GRANT ALL ON TABLE "public"."announcements" TO "authenticated";
GRANT ALL ON TABLE "public"."announcements" TO "service_role";



GRANT ALL ON SEQUENCE "public"."announcements_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."announcements_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."announcements_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."assignments" TO "anon";
GRANT ALL ON TABLE "public"."assignments" TO "authenticated";
GRANT ALL ON TABLE "public"."assignments" TO "service_role";



GRANT ALL ON TABLE "public"."attendance_records" TO "anon";
GRANT ALL ON TABLE "public"."attendance_records" TO "authenticated";
GRANT ALL ON TABLE "public"."attendance_records" TO "service_role";



GRANT ALL ON SEQUENCE "public"."attendance_records_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."attendance_records_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."attendance_records_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."bank_accounts" TO "anon";
GRANT ALL ON TABLE "public"."bank_accounts" TO "authenticated";
GRANT ALL ON TABLE "public"."bank_accounts" TO "service_role";



GRANT ALL ON TABLE "public"."batches" TO "anon";
GRANT ALL ON TABLE "public"."batches" TO "authenticated";
GRANT ALL ON TABLE "public"."batches" TO "service_role";



GRANT ALL ON TABLE "public"."branch_managed_users" TO "anon";
GRANT ALL ON TABLE "public"."branch_managed_users" TO "authenticated";
GRANT ALL ON TABLE "public"."branch_managed_users" TO "service_role";



GRANT ALL ON TABLE "public"."branch_staff" TO "anon";
GRANT ALL ON TABLE "public"."branch_staff" TO "authenticated";
GRANT ALL ON TABLE "public"."branch_staff" TO "service_role";



GRANT ALL ON SEQUENCE "public"."branch_staff_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."branch_staff_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."branch_staff_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."calls" TO "anon";
GRANT ALL ON TABLE "public"."calls" TO "authenticated";
GRANT ALL ON TABLE "public"."calls" TO "service_role";



GRANT ALL ON TABLE "public"."cash_transactions" TO "anon";
GRANT ALL ON TABLE "public"."cash_transactions" TO "authenticated";
GRANT ALL ON TABLE "public"."cash_transactions" TO "service_role";



GRANT ALL ON TABLE "public"."certificates" TO "anon";
GRANT ALL ON TABLE "public"."certificates" TO "authenticated";
GRANT ALL ON TABLE "public"."certificates" TO "service_role";



GRANT ALL ON TABLE "public"."chats" TO "anon";
GRANT ALL ON TABLE "public"."chats" TO "authenticated";
GRANT ALL ON TABLE "public"."chats" TO "service_role";



GRANT ALL ON TABLE "public"."conversation_members" TO "anon";
GRANT ALL ON TABLE "public"."conversation_members" TO "authenticated";
GRANT ALL ON TABLE "public"."conversation_members" TO "service_role";



GRANT ALL ON TABLE "public"."conversations" TO "anon";
GRANT ALL ON TABLE "public"."conversations" TO "authenticated";
GRANT ALL ON TABLE "public"."conversations" TO "service_role";



GRANT ALL ON TABLE "public"."counsellors" TO "anon";
GRANT ALL ON TABLE "public"."counsellors" TO "authenticated";
GRANT ALL ON TABLE "public"."counsellors" TO "service_role";



GRANT ALL ON SEQUENCE "public"."counsellors_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."counsellors_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."counsellors_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."departments" TO "anon";
GRANT ALL ON TABLE "public"."departments" TO "authenticated";
GRANT ALL ON TABLE "public"."departments" TO "service_role";



GRANT ALL ON TABLE "public"."email_campaigns" TO "anon";
GRANT ALL ON TABLE "public"."email_campaigns" TO "authenticated";
GRANT ALL ON TABLE "public"."email_campaigns" TO "service_role";



GRANT ALL ON SEQUENCE "public"."email_campaigns_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."email_campaigns_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."email_campaigns_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."enquiries" TO "anon";
GRANT ALL ON TABLE "public"."enquiries" TO "authenticated";
GRANT ALL ON TABLE "public"."enquiries" TO "service_role";



GRANT ALL ON SEQUENCE "public"."enquiries_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."enquiries_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."enquiries_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."enrolled_courses" TO "anon";
GRANT ALL ON TABLE "public"."enrolled_courses" TO "authenticated";
GRANT ALL ON TABLE "public"."enrolled_courses" TO "service_role";



GRANT ALL ON TABLE "public"."expenses" TO "anon";
GRANT ALL ON TABLE "public"."expenses" TO "authenticated";
GRANT ALL ON TABLE "public"."expenses" TO "service_role";



GRANT ALL ON TABLE "public"."fee_collections" TO "anon";
GRANT ALL ON TABLE "public"."fee_collections" TO "authenticated";
GRANT ALL ON TABLE "public"."fee_collections" TO "service_role";



GRANT ALL ON TABLE "public"."fee_invoices" TO "anon";
GRANT ALL ON TABLE "public"."fee_invoices" TO "authenticated";
GRANT ALL ON TABLE "public"."fee_invoices" TO "service_role";



GRANT ALL ON TABLE "public"."feedback" TO "anon";
GRANT ALL ON TABLE "public"."feedback" TO "authenticated";
GRANT ALL ON TABLE "public"."feedback" TO "service_role";



GRANT ALL ON SEQUENCE "public"."feedback_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."feedback_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."feedback_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."follow_ups" TO "anon";
GRANT ALL ON TABLE "public"."follow_ups" TO "authenticated";
GRANT ALL ON TABLE "public"."follow_ups" TO "service_role";



GRANT ALL ON TABLE "public"."institutes" TO "anon";
GRANT ALL ON TABLE "public"."institutes" TO "authenticated";
GRANT ALL ON TABLE "public"."institutes" TO "service_role";



GRANT ALL ON SEQUENCE "public"."institutes_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."institutes_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."institutes_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."institutions" TO "anon";
GRANT ALL ON TABLE "public"."institutions" TO "authenticated";
GRANT ALL ON TABLE "public"."institutions" TO "service_role";



GRANT ALL ON TABLE "public"."internships" TO "anon";
GRANT ALL ON TABLE "public"."internships" TO "authenticated";
GRANT ALL ON TABLE "public"."internships" TO "service_role";



GRANT ALL ON SEQUENCE "public"."internships_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."internships_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."internships_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."invoices" TO "anon";
GRANT ALL ON TABLE "public"."invoices" TO "authenticated";
GRANT ALL ON TABLE "public"."invoices" TO "service_role";



GRANT ALL ON TABLE "public"."journal_entries" TO "anon";
GRANT ALL ON TABLE "public"."journal_entries" TO "authenticated";
GRANT ALL ON TABLE "public"."journal_entries" TO "service_role";



GRANT ALL ON TABLE "public"."leads" TO "anon";
GRANT ALL ON TABLE "public"."leads" TO "authenticated";
GRANT ALL ON TABLE "public"."leads" TO "service_role";



GRANT ALL ON SEQUENCE "public"."leads_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."leads_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."leads_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."message_status" TO "anon";
GRANT ALL ON TABLE "public"."message_status" TO "authenticated";
GRANT ALL ON TABLE "public"."message_status" TO "service_role";



GRANT ALL ON TABLE "public"."messages" TO "anon";
GRANT ALL ON TABLE "public"."messages" TO "authenticated";
GRANT ALL ON TABLE "public"."messages" TO "service_role";



GRANT ALL ON TABLE "public"."placements" TO "anon";
GRANT ALL ON TABLE "public"."placements" TO "authenticated";
GRANT ALL ON TABLE "public"."placements" TO "service_role";



GRANT ALL ON SEQUENCE "public"."placements_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."placements_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."placements_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."refunds" TO "anon";
GRANT ALL ON TABLE "public"."refunds" TO "authenticated";
GRANT ALL ON TABLE "public"."refunds" TO "service_role";



GRANT ALL ON TABLE "public"."role_permissions" TO "anon";
GRANT ALL ON TABLE "public"."role_permissions" TO "authenticated";
GRANT ALL ON TABLE "public"."role_permissions" TO "service_role";



GRANT ALL ON SEQUENCE "public"."role_permissions_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."role_permissions_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."role_permissions_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."roles" TO "anon";
GRANT ALL ON TABLE "public"."roles" TO "authenticated";
GRANT ALL ON TABLE "public"."roles" TO "service_role";



GRANT ALL ON TABLE "public"."saved_reports" TO "anon";
GRANT ALL ON TABLE "public"."saved_reports" TO "authenticated";
GRANT ALL ON TABLE "public"."saved_reports" TO "service_role";



GRANT ALL ON SEQUENCE "public"."saved_reports_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."saved_reports_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."saved_reports_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."script_templates" TO "anon";
GRANT ALL ON TABLE "public"."script_templates" TO "authenticated";
GRANT ALL ON TABLE "public"."script_templates" TO "service_role";



GRANT ALL ON SEQUENCE "public"."script_templates_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."script_templates_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."script_templates_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."staff" TO "anon";
GRANT ALL ON TABLE "public"."staff" TO "authenticated";
GRANT ALL ON TABLE "public"."staff" TO "service_role";



GRANT ALL ON SEQUENCE "public"."staff_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."staff_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."staff_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."students" TO "anon";
GRANT ALL ON TABLE "public"."students" TO "authenticated";
GRANT ALL ON TABLE "public"."students" TO "service_role";



GRANT ALL ON SEQUENCE "public"."students_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."students_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."students_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."study_materials" TO "anon";
GRANT ALL ON TABLE "public"."study_materials" TO "authenticated";
GRANT ALL ON TABLE "public"."study_materials" TO "service_role";



GRANT ALL ON SEQUENCE "public"."study_materials_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."study_materials_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."study_materials_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."subscriptions" TO "anon";
GRANT ALL ON TABLE "public"."subscriptions" TO "authenticated";
GRANT ALL ON TABLE "public"."subscriptions" TO "service_role";



GRANT ALL ON SEQUENCE "public"."subscriptions_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."subscriptions_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."subscriptions_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."support_tickets" TO "anon";
GRANT ALL ON TABLE "public"."support_tickets" TO "authenticated";
GRANT ALL ON TABLE "public"."support_tickets" TO "service_role";



GRANT ALL ON SEQUENCE "public"."support_tickets_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."support_tickets_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."support_tickets_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."system_logs" TO "anon";
GRANT ALL ON TABLE "public"."system_logs" TO "authenticated";
GRANT ALL ON TABLE "public"."system_logs" TO "service_role";



GRANT ALL ON SEQUENCE "public"."system_logs_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."system_logs_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."system_logs_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."tasks" TO "anon";
GRANT ALL ON TABLE "public"."tasks" TO "authenticated";
GRANT ALL ON TABLE "public"."tasks" TO "service_role";



GRANT ALL ON SEQUENCE "public"."tasks_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."tasks_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."tasks_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."telecallers" TO "anon";
GRANT ALL ON TABLE "public"."telecallers" TO "authenticated";
GRANT ALL ON TABLE "public"."telecallers" TO "service_role";



GRANT ALL ON SEQUENCE "public"."telecallers_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."telecallers_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."telecallers_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."transactions" TO "anon";
GRANT ALL ON TABLE "public"."transactions" TO "authenticated";
GRANT ALL ON TABLE "public"."transactions" TO "service_role";



GRANT ALL ON SEQUENCE "public"."transactions_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."transactions_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."transactions_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."typing_status" TO "anon";
GRANT ALL ON TABLE "public"."typing_status" TO "authenticated";
GRANT ALL ON TABLE "public"."typing_status" TO "service_role";



GRANT ALL ON TABLE "public"."user_presence" TO "anon";
GRANT ALL ON TABLE "public"."user_presence" TO "authenticated";
GRANT ALL ON TABLE "public"."user_presence" TO "service_role";



GRANT ALL ON TABLE "public"."users" TO "anon";
GRANT ALL ON TABLE "public"."users" TO "authenticated";
GRANT ALL ON TABLE "public"."users" TO "service_role";



GRANT ALL ON TABLE "public"."whatsapp_chats" TO "anon";
GRANT ALL ON TABLE "public"."whatsapp_chats" TO "authenticated";
GRANT ALL ON TABLE "public"."whatsapp_chats" TO "service_role";



GRANT ALL ON SEQUENCE "public"."whatsapp_chats_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."whatsapp_chats_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."whatsapp_chats_id_seq" TO "service_role";









ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";



ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";




























