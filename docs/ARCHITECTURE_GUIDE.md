# Educrm Trainer Portal Architecture Guide

This document is the permanent reference for the architecture, layers, coding standards, and conventions of the Trainer Portal.

---

## 1. Overall Architectural Pattern

The portal uses a decoupled, clean architecture pattern that isolates React UI presentation, Server Actions, domain business services, standard database repositories, and storage buckets:

```
[Presentation Layer]    ==>   [Application Layer]   ==>   [Domain Layer]   ==>   [Infrastructure Layer]
 React Pages / Client          Server Actions              Services               Repositories & Storage
```

---

## 2. Directory Layout & Layer Responsibilities

```
lib/
├── container/    # Central application container (trainerContainer.ts)
├── auth/         # Session checking & role gates (getTrainerOrThrow)
├── mappers/      # Data conversion: DB Rows <-> UI ViewModels
├── repositories/ # Standardized CRUD database clients
├── services/     # Pure business logic and transactions
├── storage/      # Supabase Storage client and metadata checkers
├── types/        # TypeScript interfaces (database.types.ts, ui.types.ts)
└── utils/        # Shared converters, normalizers, and formatting
```

### 2.1 Repository Layer (`lib/repositories/`)
* **Responsibility:** Standard database CRUD operations (Insert, Update, Delete, Select) using the Supabase client.
* **Rules:**
  1. **No business logic:** Repositories must not run computations or permission gates.
  2. **No inter-repository calls:** Repositories are strictly isolated from one another.
  3. **Standard return contract:** All methods must return `Promise<RepositoryResult<T>>`:
     ```typescript
     export interface RepositoryResult<T> {
       data: T | null;
       error: Error | null;
     }
     ```
  4. **Error handling:** Swallowed database exceptions must be caught and mapped to standard JS `Error` instances.

### 2.2 Service Layer (`lib/services/`)
* **Responsibility:** Houses validation, metrics computations, schedule generators, and transactions orchestrations.
* **Rules:**
  1. **Constructor Dependency Injection:** Accepts repo instances via parameters. Never instantiates repositories internally.
  2. **Storage and DB coordination:** Implements compensating transactions (rollbacks) to keep storage buckets and Postgres tables synchronized.
  3. **No React or UI imports:** Stays fully agnostic of presentation.

### 2.3 Mapper Layer (`lib/mappers/`)
* **Responsibility:** Translates flat ERP records into rich UI ViewModels, and UI payloads back to Database types.
* **Rules:**
  1. **Hydration safety:** Enforces default fallback values (`""`, `0`, `"—"`, `null`) for all fields so that mappers never return `undefined` fields.
  2. **Pure functions:** Mappers are stateless, side-effect free utilities.

### 2.4 Application Container (`lib/container/`)
* **Responsibility:** The single source of truth for constructing and wiring services.
* **Rules:**
  1. Server Actions must resolve services using `createTrainerContainer(supabase)`.
  2. Keeps construction and dependency graphs in one place.

---

## 3. Security & Authentication

Every secure Server Action in the `app/trainer/` scope must execute this structure:
```typescript
const supabase = await createSupabaseServerClient();
const trainer = await getTrainerOrThrow(supabase); // Enforces role clearance
const container = createTrainerContainer(supabase); // Instantiates wired services
```

---

## 4. Workflow for Adding New Modules

To add a new module (e.g. Sprint 8: Announcements), follow this step-by-step pipeline:

```
Step 1: DB Types ──> Step 2: Repository ──> Step 3: Service ──> Step 4: Mapper ──> Step 5: Action ──> Step 6: Page
```

1. **Step 1: Type Definitions**
   Add raw types to `lib/types/database.types.ts` and UI structures to `lib/types/ui.types.ts`.
2. **Step 2: Repository**
   Create `lib/repositories/[Feature]Repository.ts` returning `RepositoryResult<T>`.
3. **Step 3: Service**
   Create `lib/services/[Feature]Service.ts` accepting the Repository in its constructor.
4. **Step 4: Mapper**
   Create `lib/mappers/[Feature]Mapper.ts` converting DB interfaces to UI models with safe default parameters.
5. **Step 5: Wiring**
   Register the repository and service inside `lib/container/trainerContainer.ts`.
6. **Step 6: Server Action**
   Expose Server Actions using `getTrainerOrThrow` and the application container.
7. **Step 7: UI Layer**
   Consume the Server Action in Next.js pages or client components.
