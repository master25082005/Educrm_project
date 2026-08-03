# EduCRM / VIPAC Admission Manager - Hierarchical Workflow & Multi-Tenant Architecture

This document defines the multi-tenant, multi-institution, multi-branch workflow architecture for the **EduCRM / VIPAC Admission Manager** platform.

---

## 1. Multi-Institution & Branch Hierarchical Workflow

### Key Rules of the Architecture:
1. **Super Admin**: Platform owner managing multiple **Institute Owners** (e.g., S.A. Engineering College Owner, MCC College Owner, etc.).
2. **Institute Owner**: Owner of a single institution who manages institution configurations and appoints the **Institute Admin**.
3. **Institute Admin**:
   - Manages top-level institutional policy and configures **Branches** (e.g., Avadi Branch, Chennai Branch).
   - **Appoints & Manages Branch Managers**: Assigns a Branch Manager to each branch to handle local operations.
   - **Single Accountant Rule**: Appoints **ONLY 1 Accountant per Institution**, who manages financial ledgers, fee collections, invoices, cash logs, and bank accounts centrally across **all branches** of that institution.
4. **Branch Manager**:
   - Appointed per branch by the Institute Admin (e.g., Avadi Branch Manager, Chennai Branch Manager).
   - Operates isolated branch-level workflows: oversees the **Admission Manager** and **Trainers/Instructors** for that specific branch.
5. **Branch Operations**:
   - **Admission Manager**: Oversees branch **Telecallers / Counsellors** who handle leads and convert them to branch students.
   - **Trainers**: Manage branch batches, study materials, daily attendance, and grading.
   - **Students**: Enrolled in branch-specific batches, while their financial invoices and fee receipts route directly to the single **Institute Accountant**.

---

### 1.1 Multi-Tenant & Hierarchical Role Access Diagram

```mermaid
flowchart TD
    SA["Super Admin (Platform Owner)"]
    
    subgraph Inst1 ["Institution 1: S.A. Engineering College"]
        IO1["Institute Owner (S.A. Eng. Owner)"]
        IA1["Institute Admin"]
        AC1["Centralized Accountant (1 per Institution)"]
        
        subgraph Branch1A ["Branch A: Avadi"]
            BM1A["Branch Manager (Avadi)"]
            AM1A["Admission Manager"]
            TC1A["Telecallers / Counsellors"]
            TR1A["Trainers / Instructors"]
            ST1A["Students (Avadi)"]
        end
        
        subgraph Branch1B ["Branch B: Chennai"]
            BM1B["Branch Manager (Chennai)"]
            AM1B["Admission Manager"]
            TC1B["Telecallers / Counsellors"]
            TR1B["Trainers / Instructors"]
            ST1B["Students (Chennai)"]
        end
    end

    subgraph Inst2 ["Institution 2: MCC College"]
        IO2["Institute Owner (MCC Owner)"]
        IA2["Institute Admin"]
        AC2["Centralized Accountant (1 per Institution)"]
        
        subgraph Branch2A ["Branch: Tambaram"]
            BM2A["Branch Manager (Tambaram)"]
            AM2A["Admission Manager"]
            TC2A["Telecallers"]
            TR2A["Trainers"]
            ST2A["Students"]
        end
    end

    %% Hierarchy Relations
    SA -->|Manages| IO1
    SA -->|Manages| IO2
    
    IO1 -->|Configures| IA1
    IA1 -->|Appoints 1 Central Accountant| AC1
    IA1 -->|Creates & Appoints| BM1A
    IA1 -->|Creates & Appoints| BM1B
    
    IO2 -->|Configures| IA2
    IA2 -->|Appoints 1 Central Accountant| AC2
    IA2 -->|Creates & Appoints| BM2A

    %% Branch 1A Flow
    BM1A -->|Oversees Admissions| AM1A
    BM1A -->|Oversees Academics| TR1A
    AM1A -->|Assigns Leads| TC1A
    AM1A -->|Enrolls| ST1A
    TR1A -->|Teaches & Grades| ST1A
    ST1A -.->|Fee Invoices & Payments| AC1

    %% Branch 1B Flow
    BM1B -->|Oversees Admissions| AM1B
    BM1B -->|Oversees Academics| TR1B
    AM1B -->|Assigns Leads| TC1B
    AM1B -->|Enrolls| ST1B
    TR1B -->|Teaches & Grades| ST1B
    ST1B -.->|Fee Invoices & Payments| AC1

    %% Styling
    style SA fill:#312e81,color:#fff,stroke:#6366f1,stroke-width:2px
    style IO1 fill:#0284c7,color:#fff
    style IO2 fill:#0284c7,color:#fff
    style IA1 fill:#0891b2,color:#fff
    style IA2 fill:#0891b2,color:#fff
    style AC1 fill:#ea580c,color:#fff,stroke:#ffedd5,stroke-width:2px
    style AC2 fill:#ea580c,color:#fff,stroke:#ffedd5,stroke-width:2px
    style BM1A fill:#0d9488,color:#fff
    style BM1B fill:#0d9488,color:#fff
    style BM2A fill:#0d9488,color:#fff
    style AM1A fill:#16a34a,color:#fff
    style AM1B fill:#16a34a,color:#fff
    style AM2A fill:#16a34a,color:#fff
    style TR1A fill:#ca8a04,color:#fff
    style TR1B fill:#ca8a04,color:#fff
    style TR2A fill:#ca8a04,color:#fff
    style TC1A fill:#9333ea,color:#fff
    style TC1B fill:#9333ea,color:#fff
    style TC2A fill:#9333ea,color:#fff
    style ST1A fill:#db2777,color:#fff
    style ST1B fill:#db2777,color:#fff
    style ST2A fill:#db2777,color:#fff
```

---

### 1.2 Institute Admin <-> Branch Manager Governance & Workflow

This section highlights the direct operational delegation and governance link between the **Institute Admin** and the **Branch Managers**.

#### Institute Admin Responsibilities:
- **Branch Creation & Management**: Creates branch records (`branches` table: Avadi Branch, Chennai Branch, etc.).
- **Branch Manager Provisioning**: Creates and assigns Branch Manager user accounts (`users` table with `role = 'Branch Manager'`).
- **Target & Resource Allocation**: Sets admission quotas, intake goals, and permitted courses/programs for each branch.
- **Multi-Branch Monitoring & Auditing**: Monitors live performance metrics, conversion rates, and staff productivity across all branches via the central Admin Control Panel.

#### Branch Manager Responsibilities:
- **Branch Resource Management**: Manages branch staff allocation (`staff` table) including Admission Managers and Trainers.
- **Admissions Oversight**: Oversees the branch Lead Pipeline, lead distribution, telecaller targets, and student enrollments.
- **Academic & Batch Supervision**: Ensures batch schedules are created, study materials uploaded, and daily attendance logged by trainers.
- **Operational Reporting**: Reports daily branch operational status and lead conversion metrics back to the Institute Admin.

```mermaid
flowchart TD
    IA["Institute Admin (Institution Level)"]
    
    subgraph IA_Responsibilities ["Institute Admin Control Room"]
        BC["1. Create & Manage Branches (`branches`)"]
        BMA["2. Appoint & Provision Branch Managers (`users`)"]
        BT["3. Set Branch Targets & Program Allocations"]
        MA["4. Multi-Branch Realtime Monitoring & Audit"]
    end
    
    IA --> BC
    IA --> BMA
    IA --> BT
    IA --> MA
    
    BMA -->|Delegates Branch Control| BM1["Branch Manager (Avadi Branch)"]
    BMA -->|Delegates Branch Control| BM2["Branch Manager (Chennai Branch)"]

    subgraph BM1_Scope ["Avadi Branch Manager Control"]
        BM1_Staff["Manage Branch Staff (Admissions & Trainers)"]
        BM1_Adm["Oversee Branch Lead Pipeline & Admissions"]
        BM1_Acad["Oversee Branch Batches & Attendance"]
        BM1_Rep["Report Daily Branch Metrics"]
    end

    subgraph BM2_Scope ["Chennai Branch Manager Control"]
        BM2_Staff["Manage Branch Staff (Admissions & Trainers)"]
        BM2_Adm["Oversee Branch Lead Pipeline & Admissions"]
        BM2_Acad["Oversee Branch Batches & Attendance"]
        BM2_Rep["Report Daily Branch Metrics"]
    end

    BM1 --> BM1_Staff
    BM1 --> BM1_Adm
    BM1 --> BM1_Acad
    BM1 --> BM1_Rep
    
    BM2 --> BM2_Staff
    BM2 --> BM2_Adm
    BM2 --> BM2_Acad
    BM2 --> BM2_Rep

    BM1_Rep -.->|Syncs Data & Metrics| MA
    BM2_Rep -.->|Syncs Data & Metrics| MA

    style IA fill:#0891b2,color:#fff,stroke:#155e75,stroke-width:2px
    style BM1 fill:#0d9488,color:#fff,stroke:#115e59,stroke-width:2px
    style BM2 fill:#0d9488,color:#fff,stroke:#115e59,stroke-width:2px
    style BC fill:#1e293b,color:#fff
    style BMA fill:#1e293b,color:#fff
    style BT fill:#1e293b,color:#fff
    style MA fill:#1e293b,color:#fff
```

---

### 1.3 Sequence Diagram: Institute Admin to Branch Manager Operational Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor IA as Institute Admin
    actor BM as Branch Manager (e.g. Avadi)
    participant AM as Admission Manager
    participant TR as Trainer / Instructor
    participant DB as System Database

    Note over IA, DB: Step 1: Branch Setup & Manager Provisioning
    IA->>DB: Create Branch ("Avadi Branch", Code: "AVD-01")
    IA->>DB: Provision Branch Manager Account (Role: "Branch Manager", branch_id: "AVD-01")
    DB-->>BM: Send Credentials & Access Link

    Note over IA, BM: Step 2: Policy & Target Allocation
    IA->>BM: Assign Intake Targets (e.g., 200 Admissions) & Permitted Courses
    
    Note over BM, DB: Step 3: Branch Operational Execution
    BM->>DB: Assign Staff & Counsellors to Avadi Branch
    BM->>AM: Set Weekly Lead Target & Monitor Call Activity
    AM->>DB: Ingest & Assign Branch Leads to Telecallers
    BM->>TR: Schedule Branch Batches & Class Rooms
    TR->>DB: Record Daily Attendance & Upload Material

    Note over BM, IA: Step 4: Real-time Governance & Reporting
    BM->>DB: Review Branch Daily Digest (Admissions, Active Batches, Attendance)
    DB-->>IA: Aggregate Branch Metrics into Institute Admin Dashboard
    IA->>BM: Perform Monthly Branch Performance Review & Goal Adjustments
```

---

### 1.4 Centralized Accounting & Multi-Branch Operational Flow

Because each Institution has **only 1 Accountant**, financial tracking consolidated across all branches operates under the following sequence:

```mermaid
sequenceDiagram
    autonumber
    actor ST as Student (e.g. Branch: Avadi)
    participant BM as Branch Manager (Avadi)
    participant AM as Admission Manager (Avadi)
    participant AC as Institute Accountant (Central - S.A. Eng.)
    participant DB as Central Database (Supabase)

    Note over ST, DB: 1. Branch Operational Admission Process
    AM->>DB: Convert Lead to Student (Branch = Avadi, Inst = S.A. Eng.)
    DB-->>AC: Trigger Auto-Invoice Creation Event

    Note over AC, DB: 2. Single Institute Accountant Central Control
    AC->>DB: Review & Issue Fee Invoice (`fee_invoices` with `branch_id`='Avadi')
    AC->>ST: Issue Fee Invoice & Razorpay/Bank Payment Link

    Note over ST, AC: 3. Payment & Ledger Reconciliation
    ST->>AC: Student Pays Fee Online / Cash
    AC->>DB: Log Payment (`fee_collections`) & Credit Bank Account (`bank_accounts`)
    AC->>DB: Post Auto-Journal Entry (`journal_entries`)

    Note over BM, AC: 4. Reports & Visibility
    BM->>DB: Branch Manager views Avadi Branch Paid vs Pending Reports
    AC->>DB: Institute Accountant views Consolidated Multi-Branch Financial Statement
```

---

### 1.5 Role Permission Matrix & Data Isolation Rules

| User Role | Tenant Scope (`institute_id`) | Branch Scope (`branch_id`) | Finance Access | Branch Admin Access |
| :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | All Institutes | All Branches | Platform Billing Only | Full System Control |
| **Institute Owner** | Single Institute | All Branches in Institute | Read-Only Summary | Full Institute Control |
| **Institute Admin** | Single Institute | All Branches in Institute | Full Financial Oversight | **Appoints & Manages Branch Managers** |
| **Accountant** *(1 per Inst)* | Single Institute | **All Branches in Institute** | **Full Access** (Invoices, Receipts, Expenses, Bank, Journals) | Financial Modules Only |
| **Branch Manager** | Single Institute | **Assigned Branch Only** | Read-Only (Branch Invoices & Progress) | **Full Branch Control** (Staff, Admissions, Batches) |
| **Admission Manager** | Single Institute | Assigned Branch Only | None | Branch Leads & Admissions |
| **Telecaller / Counsellor** | Single Institute | Assigned Branch Only | None | Assigned Branch Leads |
| **Trainer / Instructor** | Single Institute | Assigned Branch Only | None | Assigned Branch Batches |
| **Student** | Single Institute | Assigned Branch Only | Self Invoices & Receipts | Student Portal Only |

---

## 2. Updated Database Entity Schema Adjustments

To strictly enforce multi-institution multi-branch scoping with a single centralized accountant per institution, the core SQL tables use `institute_id` and `branch_id` columns:

```sql
-- 1. Institutes Table (Tenants)
CREATE TABLE public.institutes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL, -- e.g. "S.A. Engineering College"
    code VARCHAR(100) UNIQUE NOT NULL,
    plan_name VARCHAR(100) DEFAULT 'Standard',
    status VARCHAR(50) DEFAULT 'Active'
);

-- 2. Branches Table (Branches per Institute)
CREATE TABLE public.branches (
    id SERIAL PRIMARY KEY,
    institute_id INTEGER REFERENCES public.institutes(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL, -- e.g. "Avadi Branch"
    code VARCHAR(50) NOT NULL, -- e.g. "AVD-01"
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(institute_id, code)
);

-- 3. Users Table (Role Scoping)
ALTER TABLE public.users 
    ADD COLUMN IF NOT EXISTS institute_id INTEGER REFERENCES public.institutes(id),
    ADD COLUMN IF NOT EXISTS branch_id INTEGER REFERENCES public.branches(id);
```

---

## 3. Reference SQL Schema

The full 49-table SQL execution script is stored in [`setup_complete_system_schema.sql`](file:///c:/Users/lokes/OneDrive/Desktop/vipac/educrm/Educrm_project/setup_complete_system_schema.sql).
