-- Ziva Edu baseline 3/4: fees. Money records are append-only; balances are derived.

CREATE TABLE fee_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE
);
CREATE TABLE fee_structures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  academic_term_id uuid NOT NULL REFERENCES academic_terms,
  class_id uuid NOT NULL REFERENCES classes,
  is_active boolean NOT NULL DEFAULT true,
  UNIQUE (academic_term_id, class_id, name)
);
CREATE TABLE fee_structure_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fee_structure_id uuid NOT NULL REFERENCES fee_structures ON DELETE CASCADE,
  fee_category_id uuid NOT NULL REFERENCES fee_categories,
  amount numeric(14,2) NOT NULL CHECK (amount > 0),
  UNIQUE (fee_structure_id, fee_category_id)
);
CREATE TABLE student_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number text NOT NULL UNIQUE DEFAULT next_document_number('INV'),
  enrollment_id uuid NOT NULL REFERENCES student_enrollments,
  student_id uuid NOT NULL REFERENCES students,
  academic_term_id uuid NOT NULL REFERENCES academic_terms,
  fee_structure_id uuid REFERENCES fee_structures,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','issued','void')),
  due_date date,
  void_reason text,
  created_by uuid REFERENCES users,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status <> 'void' OR void_reason IS NOT NULL)
);
CREATE INDEX ON student_invoices (student_id);
-- Stops bulk invoicing billing the same structure twice.
CREATE UNIQUE INDEX one_invoice_per_structure ON student_invoices (student_id, fee_structure_id)
  WHERE status <> 'void';
CREATE TABLE invoice_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES student_invoices ON DELETE CASCADE,
  fee_category_id uuid NOT NULL REFERENCES fee_categories,
  description text NOT NULL,
  amount numeric(14,2) NOT NULL CHECK (amount > 0)
);
CREATE INDEX ON invoice_items (invoice_id);

CREATE TABLE payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_number text NOT NULL UNIQUE DEFAULT next_document_number('PAY'),
  idempotency_key uuid NOT NULL UNIQUE,
  student_id uuid NOT NULL REFERENCES students,
  amount numeric(14,2) NOT NULL CHECK (amount > 0),
  method text NOT NULL CHECK (method IN
    ('cash','airtel_money','tnm_mpamba','bank_deposit','bank_transfer','cheque')),
  reference text,
  paid_on date NOT NULL DEFAULT current_date,
  status text NOT NULL DEFAULT 'posted' CHECK (status IN ('posted','reversed')),
  received_by uuid NOT NULL REFERENCES users,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (method = 'cash' OR nullif(btrim(reference), '') IS NOT NULL)
);
CREATE INDEX ON payments (student_id);
CREATE UNIQUE INDEX payments_reference_once ON payments (method, upper(btrim(reference)))
  WHERE method <> 'cash' AND status = 'posted';
CREATE TABLE receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL UNIQUE REFERENCES payments,
  receipt_number text NOT NULL UNIQUE DEFAULT next_document_number('RCT'),
  issued_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE payment_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL REFERENCES payments,
  invoice_id uuid NOT NULL REFERENCES student_invoices,
  amount numeric(14,2) NOT NULL CHECK (amount > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON payment_allocations (payment_id);
CREATE INDEX ON payment_allocations (invoice_id);
CREATE TABLE fee_adjustments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES student_invoices,
  type text NOT NULL CHECK (type IN ('scholarship','discount','waiver')),
  amount numeric(14,2) NOT NULL CHECK (amount > 0),
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_by uuid NOT NULL REFERENCES users,
  approved_by uuid REFERENCES users,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status <> 'approved' OR approved_by IS NOT NULL)
);
CREATE INDEX ON fee_adjustments (invoice_id);
-- A refund returns unallocated money (overpayment). For allocated money, reverse the payment.
CREATE TABLE refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL REFERENCES payments,
  amount numeric(14,2) NOT NULL CHECK (amount > 0),
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','completed')),
  created_by uuid NOT NULL REFERENCES users,
  approved_by uuid REFERENCES users,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status NOT IN ('approved','completed') OR approved_by IS NOT NULL)
);
CREATE INDEX ON refunds (payment_id);
CREATE TABLE payment_reversals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL UNIQUE REFERENCES payments,
  reason text NOT NULL,
  approved_by uuid NOT NULL REFERENCES users,
  reversed_at timestamptz NOT NULL DEFAULT now()
);

CREATE VIEW invoice_balances AS
SELECT i.id AS invoice_id, i.student_id, i.status,
       t.total, a.adjusted, p.paid,
       CASE WHEN i.status = 'issued' THEN t.total - a.adjusted - p.paid ELSE 0 END AS balance
FROM student_invoices i
CROSS JOIN LATERAL (SELECT coalesce(sum(amount),0) AS total FROM invoice_items WHERE invoice_id = i.id) t
CROSS JOIN LATERAL (SELECT coalesce(sum(amount),0) AS adjusted FROM fee_adjustments
                     WHERE invoice_id = i.id AND status = 'approved') a
CROSS JOIN LATERAL (SELECT coalesce(sum(pa.amount),0) AS paid FROM payment_allocations pa
                      JOIN payments py ON py.id = pa.payment_id AND py.status = 'posted'
                     WHERE pa.invoice_id = i.id) p;

CREATE VIEW payment_credits AS
SELECT p.id AS payment_id, p.student_id,
       CASE WHEN p.status = 'posted' THEN p.amount
         - coalesce((SELECT sum(amount) FROM payment_allocations WHERE payment_id = p.id), 0)
         - coalesce((SELECT sum(amount) FROM refunds WHERE payment_id = p.id
                      AND status IN ('approved','completed')), 0)
       ELSE 0 END AS unallocated
FROM payments p;

CREATE FUNCTION guard_invoice() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.status <> 'draft' THEN RAISE EXCEPTION 'Issued invoices cannot be deleted'; END IF;
    RETURN OLD;
  END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> 'draft' THEN RAISE EXCEPTION 'Create invoices as draft, add items, then issue'; END IF;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM student_enrollments e JOIN academic_terms t ON t.academic_year_id = e.academic_year_id
      WHERE e.id = NEW.enrollment_id AND e.student_id = NEW.student_id AND t.id = NEW.academic_term_id) THEN
    RAISE EXCEPTION 'Invoice student, enrolment and term do not match';
  END IF;
  IF TG_OP = 'INSERT' THEN RETURN NEW; END IF;
  IF OLD.status = 'draft' THEN
    IF NEW.status = 'issued' AND NOT EXISTS (SELECT 1 FROM invoice_items WHERE invoice_id = OLD.id) THEN
      RAISE EXCEPTION 'Cannot issue an empty invoice';
    END IF;
    RETURN NEW;
  END IF;
  IF OLD.status = 'issued' AND NEW.status = 'void'
     AND to_jsonb(NEW) - '{status,void_reason}'::text[] = to_jsonb(OLD) - '{status,void_reason}'::text[] THEN
    IF EXISTS (SELECT 1 FROM invoice_balances WHERE invoice_id = OLD.id AND paid > 0) THEN
      RAISE EXCEPTION 'Reverse the payments before voiding this invoice';
    END IF;
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'Issued and void invoices cannot be edited';
END $$;
CREATE TRIGGER guard BEFORE INSERT OR UPDATE OR DELETE ON student_invoices FOR EACH ROW EXECUTE FUNCTION guard_invoice();

CREATE FUNCTION guard_invoice_item() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE s text;
BEGIN
  IF TG_OP <> 'INSERT' THEN
    SELECT status INTO s FROM student_invoices WHERE id = OLD.invoice_id FOR UPDATE;
    IF s <> 'draft' THEN RAISE EXCEPTION 'Items of an issued invoice are locked'; END IF;
  END IF;
  IF TG_OP <> 'DELETE' THEN
    SELECT status INTO s FROM student_invoices WHERE id = NEW.invoice_id FOR UPDATE;
    IF s <> 'draft' THEN RAISE EXCEPTION 'Items of an issued invoice are locked'; END IF;
    RETURN NEW;
  END IF;
  RETURN OLD;
END $$;
CREATE TRIGGER guard BEFORE INSERT OR UPDATE OR DELETE ON invoice_items FOR EACH ROW EXECUTE FUNCTION guard_invoice_item();

CREATE FUNCTION guard_payment() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> 'posted' THEN RAISE EXCEPTION 'New payments must be posted'; END IF;
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.status = 'posted' AND NEW.status = 'reversed'
     AND to_jsonb(NEW) - 'status' = to_jsonb(OLD) - 'status'
     AND EXISTS (SELECT 1 FROM payment_reversals WHERE payment_id = OLD.id) THEN
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'Payments cannot be edited or deleted: record a reversal';
END $$;
CREATE TRIGGER guard BEFORE INSERT OR UPDATE OR DELETE ON payments FOR EACH ROW EXECUTE FUNCTION guard_payment();

CREATE FUNCTION issue_receipt() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN INSERT INTO receipts (payment_id) VALUES (NEW.id); RETURN NULL; END $$;
CREATE TRIGGER issue_receipt AFTER INSERT ON payments FOR EACH ROW EXECUTE FUNCTION issue_receipt();

CREATE FUNCTION validate_allocation() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE p payments; i student_invoices; v numeric;
BEGIN
  -- Locks serialise concurrent allocations. Keep this READ COMMITTED (the default).
  SELECT * INTO p FROM payments WHERE id = NEW.payment_id FOR UPDATE;
  SELECT * INTO i FROM student_invoices WHERE id = NEW.invoice_id FOR UPDATE;
  IF p.status <> 'posted' OR i.status <> 'issued' OR p.student_id <> i.student_id THEN
    RAISE EXCEPTION 'Payment must be posted and the invoice issued, for the same student';
  END IF;
  SELECT unallocated INTO v FROM payment_credits WHERE payment_id = p.id;
  IF NEW.amount > v THEN RAISE EXCEPTION 'Allocation exceeds the unallocated amount (%)', v; END IF;
  SELECT balance INTO v FROM invoice_balances WHERE invoice_id = i.id;
  IF NEW.amount > v THEN RAISE EXCEPTION 'Allocation exceeds the invoice balance (%)', v; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER validate BEFORE INSERT ON payment_allocations FOR EACH ROW EXECUTE FUNCTION validate_allocation();

CREATE FUNCTION guard_adjustment() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE v numeric; s text;
BEGIN
  IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'Adjustments cannot be deleted'; END IF;
  IF TG_OP = 'UPDATE' THEN
    IF OLD.status <> 'pending'
       OR to_jsonb(NEW) - '{status,approved_by}'::text[] <> to_jsonb(OLD) - '{status,approved_by}'::text[] THEN
      RAISE EXCEPTION 'Only a pending adjustment can be approved or rejected';
    END IF;
  END IF;
  SELECT status INTO s FROM student_invoices WHERE id = NEW.invoice_id FOR UPDATE;
  IF NEW.status = 'approved' THEN
    SELECT balance INTO v FROM invoice_balances WHERE invoice_id = NEW.invoice_id;
    IF s <> 'issued' OR NEW.amount > v THEN
      RAISE EXCEPTION 'Adjustment exceeds the balance of an issued invoice';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER guard BEFORE INSERT OR UPDATE OR DELETE ON fee_adjustments FOR EACH ROW EXECUTE FUNCTION guard_adjustment();

CREATE FUNCTION guard_refund() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE v numeric; s text;
BEGIN
  IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'Refunds cannot be deleted'; END IF;
  IF TG_OP = 'UPDATE' THEN
    IF to_jsonb(NEW) - '{status,approved_by}'::text[] <> to_jsonb(OLD) - '{status,approved_by}'::text[]
       OR (OLD.status, NEW.status) NOT IN (('pending','approved'), ('pending','rejected'), ('approved','completed')) THEN
      RAISE EXCEPTION 'Invalid refund change';
    END IF;
  ELSIF NEW.status <> 'pending' THEN
    RAISE EXCEPTION 'New refunds start as pending';
  END IF;
  SELECT status INTO s FROM payments WHERE id = NEW.payment_id FOR UPDATE;
  IF TG_OP = 'UPDATE' AND NEW.status = 'approved' THEN
    SELECT unallocated INTO v FROM payment_credits WHERE payment_id = NEW.payment_id;
    IF s <> 'posted' OR NEW.amount > v THEN RAISE EXCEPTION 'Refund exceeds the unallocated amount (%)', v; END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER guard BEFORE INSERT OR UPDATE OR DELETE ON refunds FOR EACH ROW EXECUTE FUNCTION guard_refund();

CREATE FUNCTION apply_reversal() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE s text;
BEGIN
  SELECT status INTO s FROM payments WHERE id = NEW.payment_id FOR UPDATE;
  IF s <> 'posted' OR EXISTS (SELECT 1 FROM refunds WHERE payment_id = NEW.payment_id
       AND status IN ('approved','completed')) THEN
    RAISE EXCEPTION 'Payment is already reversed or has refunds';
  END IF;
  UPDATE payments SET status = 'reversed' WHERE id = NEW.payment_id;
  RETURN NULL;
END $$;
CREATE TRIGGER apply AFTER INSERT ON payment_reversals FOR EACH ROW EXECUTE FUNCTION apply_reversal();

CREATE TRIGGER immutable BEFORE UPDATE OR DELETE ON receipts FOR EACH ROW EXECUTE FUNCTION forbid_change();
CREATE TRIGGER immutable BEFORE UPDATE OR DELETE ON payment_allocations FOR EACH ROW EXECUTE FUNCTION forbid_change();
CREATE TRIGGER immutable BEFORE UPDATE OR DELETE ON payment_reversals FOR EACH ROW EXECUTE FUNCTION forbid_change();
