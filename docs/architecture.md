# Ziva Edu architecture

This document describes how the product should work together: platform layers, school instances, administrator modules, roles, workflows, and frontend conventions.

Current implementation status: the administrator portal exists as a Vite multi-page frontend with shared layout components and mock data. Backend integration is not yet connected.

## 1. Product layers

```text
Ziva Tech Platform
└── Central platform management
    └── Ziva Super Admin

Individual School Instance
├── Independent deployment and database
└── School roles
    ├── School Administrator
    ├── Headteacher
    ├── Teacher
    ├── Bursar
    ├── Parent/Guardian
    └── Student
```

### Ziva Tech Platform

The central platform owns cross-school concerns:

- Provisioning new school instances
- Subscription and platform administration
- Platform-wide monitoring and support
- No routine access to a school's daily academic records unless explicitly authorised

### Individual School Instance

Each school has its own deployment and data environment.

- One school database
- School-specific academic calendar, classes, staff, students and fees
- School Administrator configures users and permissions
- Core data must not be duplicated between modules

The frontend demo represents one fictional instance: **Likuni Boys Secondary School**.

## 2. Administrator portal modules

| Module | Responsibility |
|---|---|
| Dashboard | School-wide overview, statistics and activity |
| Students | Admissions, registration, student profiles and transfers |
| Guardians | Parent/guardian records and student relationships |
| Staff | Employee records, departments, roles and employment details |
| Academics | Academic years, terms, classes, streams and subjects |
| Attendance | Student and staff attendance |
| Examinations | Examination creation, scheduling and mark entry |
| Results | Grading, result processing and report cards |
| Timetable | Class timetables, teacher allocations and rooms |
| Fees & Finance | Fee structures, invoices, payments, balances and receipts |
| Communications | Announcements and notifications |
| Settings | School profile, academic configuration, users and permissions |

These are independent UI modules, but they share records through stable identifiers. A student is registered once, then appears in class lists, attendance registers, examination enrolment and fee records.

### Module dependency flow

```text
School setup
(academic years · terms · classes · streams · subjects)
        │
        ├──────────────► Staff
        │                (teachers, departments, assignments)
        │
        └──────────────► Students
                         (admissions and enrolment)
                                │
         ┌──────────────────────┼──────────────────────┐
         ▼                      ▼                      ▼
    Attendance            Examinations              Fees
    (daily records)       (assessments/marks)       (invoices/payments)
         │                      │                      │
         └──────────┬───────────┘                      │
                    ▼                                  ▼
              Timetable / Reports and school insights
              Report cards · attendance · finance · performance
```

### Relationship rules

- Academic years contain terms; terms contain examination periods.
- Classes belong to an academic year and may have streams.
- Subjects are offered at specific Forms and assigned to teachers.
- Student enrolment connects a student to a class for an academic year.
- Attendance is recorded against an enrolment/session, not a typed name.
- Examinations are tied to classes and subjects; marks are stored per component.
- Results and report cards are generated from published marks and grading configuration.
- Invoices belong to an enrolment; payments allocate to invoices; receipts are generated from payments.

## 3. Roles and permissions

Role awareness is configured from the beginning. `src/js/config/roles.js` is UI guidance only; the API must enforce permissions and record scope.

| Role | Main responsibilities |
|---|---|
| School Administrator | Full school configuration and management |
| Headteacher | Academic oversight, approvals and school reports |
| Teacher | Assigned classes, attendance, marks and student performance |
| Bursar | Fee structures, invoices, payments and receipts |
| Parent/Guardian | Their children's attendance, results, fees and announcements |
| Student | Personal timetable, results, assignments and announcements |
| Ziva Super Admin | School onboarding, subscriptions and platform administration |

Examples of required boundaries:

- A teacher must not automatically see financial records.
- A bursar must not automatically change examination results.
- Parents and students must only see their own children/own records.
- Publishing results, reversing payments and changing sensitive configuration require explicit permissions.

The school administrator can configure permissions within the boundaries defined by the platform.

## 4. School onboarding workflow

1. Ziva Tech creates and provisions the school instance.
2. The School Administrator receives access.
3. The administrator completes the school profile.
4. The administrator configures academic years and terms.
5. The administrator creates Forms 1–4 classes, streams and subjects.
6. The administrator adds staff and assigns roles.
7. The administrator registers students and assigns them to classes.
8. The administrator configures fee structures.
9. The school begins normal daily operation.

This order matters: student registration should not be considered complete without an academic year, class and subject structure.

## 5. Normal school operations

- Teachers take attendance for their assigned classes.
- The bursar records fee payments and generates receipts.
- The administrator monitors enrolment, attendance and outstanding fees.
- Teachers enter examination marks.
- The system calculates results using the school's grading configuration.
- Report cards are generated from published results.
- Parents and students eventually use their own portals.

Every screen should be judged against these workflows, not only against visual completeness.

## 6. Frontend organisation

The frontend is a Vite multi-page application using HTML5, Tailwind CSS, vanilla JavaScript ES modules, Chart.js and local Lucide-style SVG icons. Blue is the primary accent, `#FFF3F4` is the soft secondary accent, `#202C4B` is the main text color and `#FAFAFC` is the page background. Emerald/amber/rose remain reserved for status and feedback.

### Page location decision

All administrator HTML pages live flat in `school/`:

```text
school/dashboard.html
school/students.html
school/school-profile.html
```

Module JavaScript stays in `src/js/modules/`. Do not move pages into nested folders such as `school/dashboard/index.html`.

### Directory layout

```text
src/
├── css/
│   ├── input.css          # Tailwind entry
│   ├── components.css     # Component-level styles
│   └── custom.css         # Branded styles/animations
├── js/
│   ├── components/
│   │   ├── sidebar.js
│   │   ├── topbar.js
│   │   ├── page-header.js
│   │   ├── stat-card.js
│   │   ├── data-table.js
│   │   ├── modal.js
│   │   └── notifications.js
│   ├── layouts/
│   │   └── admin-layout.js
│   ├── modules/
│   │   ├── dashboard/
│   │   ├── students/
│   │   ├── guardians/
│   │   ├── staff/
│   │   ├── academics/
│   │   ├── attendance/
│   │   ├── examinations/
│   │   ├── results/
│   │   ├── timetable/
│   │   ├── finance/
│   │   ├── communications/
│   │   ├── settings/
│   │   ├── auth/
│   │   └── shared/
│   ├── data/
│   │   └── mock/
│   ├── utils/
│   │   ├── page.js
│   │   ├── icons.js
│   │   ├── dates.js
│   │   ├── formatters.js
│   │   ├── validators.js
│   │   └── currency.js
│   └── config/
│       ├── app-config.js
│       ├── identity.js
│       ├── navigation.js
│       └── roles.js
```

### Shared shell contract

Page HTML provides mount points:

```html
<div id="sidebar"></div>
<div id="topbar"></div>
<main>
  <div id="page-header"></div>
  <div id="stat-cards"></div>
  <div id="module-table"></div>
</main>
```

JavaScript renders the shared shell and module content:

```text
bootAdminPage()
  └── mountAdminPage()
      ├── renderSidebar()
      ├── renderTopbar()
      └── renderContent()   # page-specific module renderer
```

Changing the sidebar or topbar should require changing one file, not every page.

### Single sources of truth

- `config/app-config.js` — platform name, currency, locale, secondary levels
- `config/identity.js` — demo school, user, term and academic year
- `config/navigation.js` — sidebar sections and real Vite page paths
- `config/roles.js` — role layers and module access hints
- `data/mock/` — all demonstration records
- `utils/page.js` — common admin bootstrap

### Reusable components

- `page-header.js` — consistent page titles, descriptions and actions
- `stat-card.js` — summary cards with optional icons/change indicators
- `data-table.js` — table rendering from column definitions
- `modal.js` — demo dialogs
- `notifications.js` — toast messages
- `sidebar.js` and `topbar.js` — shared application chrome

## 7. Data strategy

### Stage 1 — Frontend demonstration

- Realistic mock data in `src/js/data/mock/`
- Functional tables, filters, dropdowns and modals
- Simulated create/edit/delete flows
- Presentation code separated from records

### Stage 2 — Backend integration

- Replace mock imports with API calls
- Add authentication and role permissions
- Implement file uploads and document storage
- Preserve record relationships through IDs

### Stage 3 — Production readiness

- Security and access control
- Backups and recovery
- Audit logs
- Performance optimisation
- Deployment and monitoring

### Security rule

The frontend must never contain database credentials, service-role keys or privileged Supabase keys. Protected operations belong in the backend.

## 8. Implementation status

Implemented in the frontend:

- Login page
- Shared administrator layout
- Navigation, identity and role configuration
- Dashboard with Chart.js charts and reusable cards
- School profile, academic years and classes/subjects
- Student management CRUD demo (register, profile, edit/transfer, status, remove, CSV export) with browser-local persistence
- Basic module directories for guardians, staff, attendance, timetable, examinations, results, finance, communications and settings
- Role/module access summary in Settings

Still to do:

- Full CRUD flows and validation for remaining modules
- Role-aware rendering and navigation filtering
- Backend API integration
- Grading configuration and report-card generation
- Teacher, headteacher, bursar, parent and student portals
- Ziva Super Admin platform portal
