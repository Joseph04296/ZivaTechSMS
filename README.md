# Ziva Edu

Ziva Edu is a **secondary-school management system** for Malawian schools. The repository currently contains a Vite multi-page frontend and the preserved PostgreSQL/Prisma API baseline.

The frontend uses **HTML5 + Tailwind CSS + vanilla JavaScript ES modules**. There is no React dependency.

## Demo sign-in

Demo credentials · password `password123` for all accounts · school `Likuni Boys Secondary School` · `Term 2 · 2025/2026`

| Portal | Email | Landing page |
| --- | --- | --- |
| School Administrator | `sarah.banda@likuniboys.edu.mw` | `/school/dashboard.html` |
| Headteacher | `michael.phiri@likuniboys.edu.mw` | `/headteacher/dashboard.html` |
| Teacher | `grace.moyo@likuniboys.edu.mw` | `/teacher/dashboard.html` |
| Bursar | `patrick.kumwenda@likuniboys.edu.mw` | `/bursar/dashboard.html` |
| Parent/Guardian | `james.banda@likuniboys.edu.mw` | `/parent/dashboard.html` |
| Student | `chisomo.banda@likuniboys.edu.mw` | `/student/dashboard.html` |

Accounts are created and managed by the School Administrator in **Admin → Settings & Users**. These are demo-only credentials; a real deployment must authenticate and enforce permissions on the backend.

## Product scope

- Secondary schools only: **Forms 1–4**
- MSCE-style examinations and report cards
- Fees, invoices, payments and balances in **MWK**
- Realistic Malawian mock data until the backend is connected

## Three product layers

1. **Ziva Tech Platform** — central school onboarding, subscriptions and platform administration (`Ziva Super Admin`)
2. **Individual School Instance** — one independent deployment and data environment per school
3. **School roles** — School Administrator, Headteacher, Teacher, Bursar, Parent/Guardian and Student

Each school gets its own deployment and database. Ziva Tech manages the platform centrally; each school manages its own operations.

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open the URL shown by Vite, usually `http://localhost:5173`.

Build and preview:

```bash
npm run build
npm run preview
```

## Current screens

All administrator pages stay in a **single flat `school/` folder**. Each HTML file is a real Vite entry point.

- `/` — sign-in page (`index.html`) with demo role-based routing (Administrator / Headteacher / Teacher / Bursar)
- `/school/dashboard.html` — school overview
- `/school/students.html` — students, filters and fee balances
- `/school/guardians.html` — guardians linked to students
- `/school/staff.html` — staff and teachers
- `/school/school-profile.html` — school identity and contact details
- `/school/academic-years.html` — academic years and terms
- `/school/academics.html` — Forms 1–4 classes, streams and subjects
- `/school/attendance.html` — daily attendance records
- `/school/timetable.html` — lessons, periods and allocations
- `/school/examinations.html` — examination schedule and mark-entry status
- `/school/results.html` — grades, pass rates and report cards
- `/school/finance.html` — invoices, payments and balances
- `/school/communications.html` — announcements and notifications
- `/school/settings.html` — users, configuration areas and role access summary

## Frontend architecture

The pattern is intentional:

- HTML defines mount points and page structure.
- JavaScript modules populate shared components and data.
- Every admin page uses the same application shell.
- Shared UI is changed once, not copied into each page.

```text
.
├── index.html                    # Sign-in page (Vite entry)
├── school/                       # Flat administrator HTML pages
│   ├── index.html
│   ├── students.html
│   ├── school-profile.html
│   ├── academic-years.html
│   ├── academics.html
│   └── ...
├── headteacher/                  # Flat headteacher HTML pages
│   ├── index.html
│   ├── students.html
│   └── ...
├── teacher/                      # Flat teacher HTML pages
│   ├── dashboard.html
│   ├── students.html
│   └── ...
├── bursar/                       # Flat bursar HTML pages
│   ├── dashboard.html
│   ├── invoices.html
│   └── ...
├── src/
│   ├── css/
│   │   ├── input.css             # Tailwind entry
│   │   ├── components.css        # Shared component styles
│   │   └── custom.css            # Branded styles and animations
│   └── js/
│       ├── components/           # Sidebar, topbar, tables, headers, cards, modals, toasts
│       ├── config/               # App, identity, navigation and role configuration
│       ├── data/mock/            # All demonstration data
│       ├── layouts/              # Shared administrator shell
│       ├── modules/              # Per-feature page logic
│       │   ├── academics/
│       │   ├── auth/
│       │   ├── dashboard/
│       │   ├── settings/
│       │   ├── students/
│       │   └── ...
│       ├── utils/                # Dates, formatters, icons, validation, page bootstrap
│       └── main.js               # Shared frontend entry (loads CSS)
├── public/                       # Static assets
├── apps/api/                     # Prisma/PostgreSQL backend baseline
├── docs/
│   ├── architecture.md           # Product and frontend architecture
│   └── DATABASE_DESIGN.md
├── vite.config.js                # Multi-page build entries
├── tailwind.config.js
└── postcss.config.js
```

### Shared foundation

- `src/js/config/identity.js` is the single demo identity: **Likuni Boys Secondary School**, **Sarah Banda**, **Term 2 · 2025/2026**.
- `src/js/config/navigation.js` is the single sidebar source. Every link points to a real `/school/*.html` path.
- `src/js/config/roles.js` contains UI role/module guidance. The backend must enforce real permissions.
- `src/js/layouts/admin-layout.js` mounts the shared sidebar and topbar.
- `src/js/utils/page.js` is the common page bootstrap used by admin modules.
- `src/js/components/` contains reusable page headers, stat cards, data tables, modals and notifications.
- `src/js/data/mock/` keeps demonstration records separate from presentation code.
- Icons are rendered locally from `src/js/utils/icons.js`; charts use Chart.js.
- Demo auth uses `ziva_session` in `localStorage`; the top-bar user menu provides "Log out" on all portals.
- Demo state keys: `ziva_students_demo_v1` (registered students), `ziva_users_demo_v1` (managed accounts) and `ziva_attendance_demo_v1` (saved class registers).
- Visual style matches Ziva People: teal primary `#0b7a70` (`brand` scale), navy `#162b39` text, `#f6f8f8` page background and sidebar, Geist type. Tokens live in `tailwind.config.js`; shared classes in `src/css/input.css`.
- Style rules: sentence-case labels, plain line icons without backgrounds, outlined status pills, no outside font servers (Geist is in `src/css/fonts/`).

### Module relationships

School setup (`academic years`, `terms`, `classes`, `streams`, `subjects`) is the foundation. A registered student then becomes available in class lists, attendance, examination enrolment and fee records. Staff are linked to subjects, classes and timetable allocations. Results depend on examinations and grading configuration; finance depends on enrolled students and fee structures.

Do not register the same student separately in each module.

## Portal access and responsibilities

Ziva Edu is one school system with role-based portals. Each user signs in with a school account and only sees information relevant to their role. The matrix below is the planned access model (and the UI guidance baseline in `src/js/config/roles.js`); the backend/API must enforce the same rules.

### Access matrix

| Area / information | Ziva Super Admin | School Administrator | Headteacher | Teacher | Bursar | Parent/Guardian | Student |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Platform schools, onboarding, subscriptions | Manage | No | No | No | No | No | No |
| School profile, academic years, terms, classes, subjects | View/support | Manage | View/approve | View | No | No | No |
| Student registration, profiles, transfers, status | View/support | Manage | View/manage | View assigned students | No | View own child(ren) | View own profile |
| Guardian records and student links | View/support | Manage | View | View relevant contacts | No | View own details | No |
| Staff records and role assignment | View/support | Manage | View | No | No | No | No |
| Attendance register (daily/term) | View/support | Manage/setup | View/monitor | Mark for assigned classes | No | View own child(ren) | View own |
| Timetable | View/support | Manage/setup | View/approve | View own/assigned classes | No | View own child(ren) | View own |
| Examinations and mark entry | View/support | Manage/setup | View/approve | Enter marks for assigned subjects/classes | No | No | No |
| Results, grades, report cards | View/support | Manage/publish | Review/approve/publish | Enter/view assigned class results | No | View own child(ren) | View own |
| Fees, invoices, payments, balances, receipts | View/support | Configure/view | No (unless explicitly granted) | No | Manage/process | View/pay own child(ren) balance | View own balance |
| Announcements/communications | Platform notices | Create/manage school notices | Create/manage school notices | Create class/subject notices (as allowed) | Finance notices (as allowed) | Receive/respond as allowed | Receive |
| Settings, users, permissions | Platform settings | Manage school users/settings | No | No | No | No | No |

### Role responsibilities

#### Ziva Super Admin (Ziva Tech platform)
- Onboards schools and creates the school's initial administrator account.
- Manages platform-level configuration, subscriptions and support access.
- Can support a school instance when needed, but does not run day-to-day school operations.
- Cannot be used as a shortcut to bypass school-level audit/accountability rules.

#### School Administrator
- Sets up the school: profile, academic years, terms, classes, streams, subjects and calendars.
- Registers and manages students, guardians, staff records and user accounts.
- Assigns roles and controls who can access which school modules.
- Can view school-wide operational information (students, attendance, timetable, exams, results, finance summaries).
- Can post school-wide announcements.
- Does not replace approval workflows where the school requires headteacher review (for example report publishing).

#### Headteacher
- Oversees academic and operational quality across the school.
- Reviews attendance, class performance, exam outcomes and report cards.
- Approves/publishes academic reports or results when the school workflow requires approval.
- Can post school/staff announcements.
- Does not process fee payments or edit finance ledgers unless also assigned an administrative/finance role.

#### Teacher
- Sees assigned classes, subjects, students and timetable.
- Marks attendance for assigned classes.
- Enters assessment/exam marks for assigned subjects and classes.
- Views results for assigned classes and contributes to report preparation.
- Can post class/subject announcements or learning notices (when enabled by school policy).
- Cannot access fee ledgers, payment processing, school-wide user management or system configuration.

#### Bursar
- Manages school finance records: fee structures, invoices, payments, balances and receipts.
- Records/processes payments and confirms cleared/outstanding balances.
- Can post finance-related notices (for example payment deadlines) when enabled.
- Cannot register students into academic classes, mark attendance, enter exam marks, or change results/report cards.

#### Parent/Guardian
- Sees only their linked child(ren), not other learners' records.
- Views attendance, timetable, published results/report cards, announcements and fee balances for their child(ren).
- Can receive invoices/receipts and make or confirm payments through approved channels (when online payments are enabled).
- Cannot edit school records, marks, attendance registers or other families' information.

#### Student
- Sees only their own profile and school information.
- Views own timetable, attendance summary, published results/report cards, announcements and fee balance.
- Cannot view other students' records or change academic/finance data.

### Key workflow ownership

- **Student registration:** School Administrator creates/admissions-manages the student record; the Headteacher may oversee approval depending on school policy. Once registered, the same student record is used across attendance, exams, results and finance.
- **Teacher accounts:** The Headteacher recommends staffing/teaching assignments, but the **School Administrator creates the staff record and account** and assigns the Teacher role in Admin → Settings & Users / Staff.
- **Fee payments:** Fee records, invoices, payment capture, balances and receipts are updated in the **Bursar portal → Payments / Invoices / Receipts**. The Bursar is the finance data-entry owner; Admin may configure/view finance settings but should not process payments.
- **Attendance:** Teachers mark Present/Absent/Late/Excused for assigned classes in **Teacher portal → Attendance**. Admin/Headteachers monitor and intervene; they are not the daily register data-entry owner.
- **Timetable:** The School Administrator builds the master timetable from classes, subjects, staff and periods in **Admin portal → Timetable / Academics**. The Headteacher reviews/approves the structure; teachers view assigned lessons.
- **Announcements:** School-wide notices are posted by Administrators/Headteachers; Teachers may post class/subject notices; Bursar may post finance notices; Parents/Guardians and Students receive relevant notices.
- **Examination timetable:** The School Administrator creates/uploads the examination timetable in **Admin portal → Examinations**; the Headteacher reviews/approves before publication to teachers, students and guardians.
- **Marks and report results:** Teachers enter marks for assigned subjects. The **Headteacher approves and publishes** results/report cards; Parents/Guardians and Students see only published results for the linked student.

## Data stages

1. **Frontend demonstration** — realistic mock data, functional filters/forms/modals, simulated CRUD.
2. **Backend integration** — replace mock records with API data, add authentication and permissions.
3. **Production readiness** — security, backups, audit logs, performance, monitoring and deployment.

## Development order

1. Foundation and dashboard — done
2. School configuration — done
3. Student management — registration, profile, edit/transfer, status changes, export and demo persistence implemented
4. Staff management — basic directory present
5. Attendance — teacher daily register implemented (Present/Absent/Late/Excused, class/date persistence, admin/headteacher monitoring)
6. Examinations and results — basic directories present
7. Finance — basic directory present
8. Timetable and communications — basic directories present
9. User management and settings — admin can create/edit accounts and assign portal roles with demo persistence
10. Headteacher portal — demo portal added (dashboard, students, guardians, staff, academics, attendance, timetable, exams, results, communications)
11. Teacher portal — demo portal added (dashboard, my students, classes/subjects, functional attendance register, timetable, exams, results, announcements)
12. Bursar portal — demo portal added (dashboard, invoices, payments, fee structure, balances, receipts, finance notices)
13. Parent and student portals — pending
14. Ziva Super Admin platform portal — pending

## Database / API baseline

Existing database work is preserved:

- `apps/api/prisma/schema.prisma`
- `apps/api/prisma/migrations/`
- `apps/api/tests/schema.test.sql`
- `docs/DATABASE_DESIGN.md`

See `INSTRUCTIONS.md` for database setup and migration notes.

## Important conventions

- Do not create nested page folders under `school/`; keep pages flat.
- Do not alter `apps/api/prisma/migrations/` from frontend work.
- Do not put passwords, service-role keys or privileged Supabase keys in frontend code.
- Keep text files UTF-8; use `·` as the separator.
