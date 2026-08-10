# EduCRM - Trainer Portal Database Integration Guide

This guide establishes the architecture, naming conventions, and coding patterns required to safely integrate the Trainer Portal with the core ERP database. **The company's ERP database schema must remain unmodified.**

---

## 1. Architectural Layers Flow

All Trainer Portal modules must follow a strict, non-destructive data flow:

```
[React UI] ──(View Models)
    │
    ▼
[Server Actions / API Routes]
    │
    ▼
[Services] ──(Orchestrates business logic, CSV parsing, calculation)
    │
    ▼
[Mappers] ──(Translates flat Database rows <-> UI View Models)
    │
    ▼
[Repositories] ──(Encapsulates raw Supabase client read/write queries)
    │
    ▼
[Supabase Client]
    │
    ▼
[schema.sql Database]
```

* **UI (React Component):** Renders fields using clean variables (e.g. `batch.name`, `student.roll`). The UI must **never** reference database-specific column names.
* **Server Actions / API Routes:** Act as entry gates for server-side code execution. They receive user payloads and delegate to **Services**.
* **Services (`lib/services/`):** Carry all business logic, validation, calculations, CSV imports/exports, and file upload coordination. Services orchestrate repositories and storage.
* **Mappers (`lib/mappers/`):** Provide pure mapping functions that convert database entities into clean frontend models, preventing schema leakages.
* **Repositories (`lib/repositories/`):** Expose clean, database-only functions (Insert, Read, Update, Delete). Repositories return **raw** database entities.

---

## 2. Table Classification & Guidelines

### A. SHARED ERP TABLES (Do NOT modify, reuse only)
* **`users`:** Stores global authentication profiles. Modify only via nullable options.
* **`students`:** Referenced by admissions, placements, billing, and ticketing. Must never be structurally replaced.
* **`batches`:** Referenced by student courses.
* **`enrolled_courses`:** Maps student-batch enrollment.
* **`messages` / `conversations`:** Shared messaging threads.

### B. TRAINER-OWNED TABLES (Safe to extend)
* **`assignments`:** Unified assignment structure which stores both definitions and submissions.
* **`study_materials`:** Stores learning resource metadata.
* **`attendance_records`:** Tracks student attendance dates.
* **`feedback`:** Registers student comments and ratings.

---

## 3. Mandatory Naming Conventions & Rules

### Repositories Rulebook:
1. **Database Only:** Repositories must NOT parse CSV strings, write files to storage, or calculate performance averages.
2. **Returns Raw:** Functions must return typed database rows (e.g. `DBStudent` or `DBAssignment`) or `null`/`void`.
3. **Naming:** Standard files end in `Repository.ts` and reside in `lib/repositories/`.

### Services Rulebook:
1. **Carry Business Logic:** All grades, passing percentages, and file formats must be handled in the service.
2. **Call Repositories:** Services fetch raw rows from repositories, calculate figures, and pass them to mappers.
3. **Naming:** Files end in `Service.ts` and reside in `lib/services/`.

### Mappers Rulebook:
1. **Pure Functions:** Mappers are stateless utilities (`toUIStudent`, `toDBStudent`).
2. **Naming:** Files end in `Mapper.ts` and reside in `lib/mappers/`.

---

## 4. Reusable Client & Authentication Patterns

Always use the appropriate Supabase client:
* **Browser-side:** Import `supabase` from `lib/supabase/client`.
* **Server-side (Components/Actions):** Call `await createSupabaseServerClient()` from `lib/supabase/server`.
* **Admin Actions (RLS Bypass):** Call `createSupabaseServiceRoleClient()` from `lib/supabase/service-role`.

### Resolving Trainer Identity:
Always resolve user clearance via the centralized trainer helper:
```typescript
import { getTrainerOrThrow } from "@/lib/auth/trainerAuth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const supabase = await createSupabaseServerClient();
const trainerUser = await getTrainerOrThrow(supabase);
// trainerUser.name is the correct string to match instructor_name
```
