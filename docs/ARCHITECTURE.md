# Trainer Portal System Architecture

This document defines the architectural guidelines, design patterns, folder structures, and coding conventions for the Trainer Portal.

---

## 1. Architectural Layers

We follow a decoupled, clean architecture:
```
UI (React Page/Client) ──> Server Actions ──> Service Layer ──> Repository Layer ──> Supabase (ERP DB)
                                                     │
                                                     └───────► Storage Layer (Supabase Storage)
```

### 1.1 Repository Layer (`lib/repositories/`)
* **CRUD Only:** Repositories must perform pure Database operations (Insert, Update, Delete, Select) using the Supabase client.
* **No Business Logic:** No statistics calculation, no permissions enforcement, and no verification gates.
* **Isolation:** A repository must never import or depend on another repository.
* **Standard Return Contract:** Every repository method must return a `Promise<RepositoryResult<T>>` where:
  ```typescript
  export interface RepositoryResult<T> {
    data: T | null;
    error: Error | null;
  }
  ```
* **No Raw Exceptions:** Catch raw Supabase database exceptions inside try/catch blocks and map them to unified standard `Error` objects.

### 1.2 Service Layer (`lib/services/`)
* **Core Business Logic:** Handles all validation, calculations (e.g., attendance averages, assignment scores), schedule generation, and business rules.
* **Dependency Injection (DI):** Repositories and other services are passed into the constructor. Services must never instantiate their own dependencies internally.
* **Compensating Transactions:** Services orchestrate multi-step data flows (e.g., uploading to Supabase Storage and inserting metadata to PostgreSQL) and implement fallback rollbacks to prevent orphaned files.
* **No React or UI Imports:** Services must remain completely agnostic of React, DOM, or client-side context.
* **No Direct Database Client:** Services interact with repositories and storage abstractions, never calling the Supabase client query builder (`supabase.from(...)`) directly.

### 1.3 Mapper Layer (`lib/mappers/`)
* **Pure Mapping functions:** Translates database rows (ERP entities) into UI ViewModels (and vice-versa).
* **Safe Defaults:** Ensure all mapped UI fields have sensible fallback values (`""`, `0`, `"—"`, `null`) to prevent React runtime hydration crashes. Mapped objects must never return `undefined` values.
* **Zero Dependencies:** Mappers are stateless, pure utilities. They must never query databases, execute business logic, or trigger state modifications.

### 1.4 Storage Layer (`lib/storage/`)
* **Decoupled Binary I/O:** `StorageService` manages file reading, uploading, copy/move operations, and bucket removals. It has no knowledge of Postgres database tables.
* **Metadata & Validation:** `StorageMetadataService` handles filename sanitization, unique suffix generation (timestamp/random), extension parsing, and mime-type/file-size boundary checks.
* **Dynamic Resolution:** Databases store only bucket names, mime-types, and relative paths. Public or signed URLs must be generated dynamically on-demand rather than stored as hardcoded permanent links in database rows.

---

## 2. Shared Patterns & Policies

### 2.1 Authentication & Authorization
* **Server Action Security:** Every trainer-specific Server Action must call the `getTrainerOrThrow(supabase)` helper as its first step.
* **Scoping:** Actions must scope all query filters to the trainer's name or username to prevent cross-tenant trainer access.

### 2.2 Error Handling & Validation
* **Validation Layer:** User input fields are checked via dedicated validators (e.g., `validateCreateAssignmentFields`) returning a structured dictionary of string error messages.
* **Repository Errors:** Swallowed raw Postgres codes are converted to friendly standard `Error` messages by repositories.
* **Server Action Bound:** Server actions catch exceptions thrown by services and return a unified client response format: `{ success: boolean; message?: string; validationErrors?: Record<string, string> }`.

### 2.3 Compensating Transaction Strategy
* When operations cross boundary contexts (e.g. Storage + Database), the service must track state:
  ```typescript
  // Example Upload Flow
  const upload = await storage.upload(...);
  if (upload.error) return fail();
  
  const db = await repo.insert(...);
  if (db.error) {
     // Trigger rollback
     await storage.deleteFiles([upload.path]);
     return fail(db.error);
  }
  ```

---

## 3. Directory Layout & Boundaries

```
lib/
├── auth/         # Role verification and session helpers (getTrainerOrThrow)
├── mappers/      # Database Row <-> UI ViewModel translation mappers
├── repositories/ # Standardized CRUD database layers
├── services/     # Domain business logic & repository DI orchestrators
├── storage/      # Storage bucket operations and validation metadata
├── types/        # Global TS interfaces (database.types.ts, ui.types.ts)
└── utils/        # Generic shared logic (cn, formatting, validators)
```
