# Ziva Edu database design v1.2

PostgreSQL 16, Prisma 6. One database per school. 66 tables, 2 views.

## Core relationships

```mermaid
erDiagram
  users ||--o{ user_roles : has
  roles ||--o{ user_roles : grants
  users ||--o| staff : "logs in as"
  students ||--o{ student_guardians : has
  guardians ||--o{ student_guardians : has
  students ||--o{ student_enrollments : history
  classes ||--o{ student_enrollments : holds
  examinations ||--o{ exam_classes : "sat by"
  exam_classes ||--o{ exam_subjects : includes
  exam_subjects ||--o{ exam_components : "weighted as"
  exam_components ||--o{ marks : receives
  student_enrollments ||--o{ marks : earns
  result_publications ||--o{ report_cards : issues
  report_cards ||--o{ report_card_subjects : freezes
  attendance_sessions ||--o{ student_attendance : records
  student_enrollments ||--o{ student_invoices : billed
  student_invoices ||--o{ invoice_items : contains
  students ||--o{ payments : makes
  payments ||--|| receipts : produces
  payments ||--o{ payment_allocations : splits
  student_invoices ||--o{ payment_allocations : settles
  payments ||--o| payment_reversals : "undone by"
```

## Changes from the Bolt schema

| Problem found | Fix |
|---|---|
| `app_is_admin()` compared `user_roles.user_id` with `auth.uid()`, but `users.id` is a separate random ID, so normal accounts got no rights | Supabase auth and RLS removed; own users and sessions, as the spec says |
| Any signed-in user could read, edit or delete all notifications and insert audit rows | No direct client access; audit log is append-only |
| Policies used permission codes that were never seeded (`report.*`, `timetable.*`, `notification.*`, `announcement.*`) | One seeded permission list |
| Anyone with `fees.view` could create refunds and reversals | Separate approval permissions |
| Payments were not fully protected, and allocations had no limit | Triggers: append-only, no over-allocation, derived balances |
| Two grading systems side by side | One: `grading_profiles` and `grade_bands` |
| Exams not tied to classes; CA weights had no place for CA marks | `exam_classes`, `exam_components`, marks per component |
| Published marks could still be inserted or changed by some routes | Locked by trigger; `correction` status, then republish |
| Guardians without a login could not be sent SMS | `notifications.guardian_id` |
| Duplicate registers when the session label was empty | Required label, nulls treated as equal |
| `headteacher` role missing | Added |

## Rules the API must enforce
The database does **not** know who is asking.
- Permission check on every route.
- Record scope: teachers only their `teacher_assignments` / `class_teachers`,
  parents only their children. This includes `medical_notes`.
- Publishing, in one transaction: compute results, set the exam to `published`,
  set old report cards `is_latest = false`, insert the publication, cards and
  subject rows.
- Recording a payment: one transaction with a client `idempotency_key`.
- Require a different approver from the creator for adjustments and refunds,
  if the school has two such people.
- Write `audit_logs` for sensitive actions. Hash passwords with Argon2id and
  store only hashes of session and reset tokens.

## Configure before real results
Only an example percentage scale is seeded. MSCE and primary grade bands,
best-six rules and qualification conditions must be entered and confirmed with
a school against current MANEB rules. Required subjects go in
`aggregation_rules`.

## Not covered
Automated mobile money, payroll, LMS, library, transport.
