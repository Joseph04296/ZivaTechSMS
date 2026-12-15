-- Run on an EMPTY, migrated, disposable database. Everything is rolled back.
\set ON_ERROR_STOP on
\set QUIET on
BEGIN;
CREATE FUNCTION pg_temp.ok(label text, q text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN EXECUTE q; RAISE NOTICE 'PASS  %', label; END $$;
CREATE FUNCTION pg_temp.rejects(label text, q text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  BEGIN EXECUTE q; EXCEPTION WHEN raise_exception OR unique_violation OR check_violation OR foreign_key_violation THEN
    RAISE NOTICE 'PASS  %', label; RETURN; END;
  RAISE EXCEPTION 'FAIL  % (was accepted)', label;
END $$;
CREATE FUNCTION pg_temp.eq(label text, q text, expected text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE v text;
BEGIN EXECUTE q INTO v;
  IF v IS DISTINCT FROM expected THEN RAISE EXCEPTION 'FAIL  % (got %)', label, v; END IF;
  RAISE NOTICE 'PASS  %', label;
END $$;

INSERT INTO users (id, full_name, username) VALUES ('00000000-0000-0000-0000-0000000000a1','Test Admin','admin');
INSERT INTO academic_years VALUES ('00000000-0000-0000-0000-0000000000b1','2027','2027-01-01','2027-12-31',true);
INSERT INTO academic_terms VALUES ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000b1','Term 1','2027-01-05','2027-04-01',true);
INSERT INTO classes VALUES ('00000000-0000-0000-0000-0000000000d1','Form 1',9,'secondary');
INSERT INTO students (id, first_name, last_name) VALUES ('00000000-0000-0000-0000-0000000000e1','Test','Student'), ('00000000-0000-0000-0000-0000000000e2','Other','Student');
INSERT INTO student_enrollments (id, student_id, academic_year_id, class_id) VALUES ('00000000-0000-0000-0000-0000000000f1','00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-0000000000b1','00000000-0000-0000-0000-0000000000d1');
INSERT INTO subjects VALUES ('00000000-0000-0000-0000-000000000051','ENG','English');

SELECT pg_temp.rejects('second active enrolment in a year', $q$INSERT INTO student_enrollments (student_id, academic_year_id, class_id) VALUES ('00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-0000000000b1','00000000-0000-0000-0000-0000000000d1')$q$);

INSERT INTO examinations (id, name, academic_year_id, academic_term_id) VALUES ('00000000-0000-0000-0000-000000000061','Mid-term','00000000-0000-0000-0000-0000000000b1','00000000-0000-0000-0000-0000000000c1');
INSERT INTO exam_classes (id, examination_id, class_id) VALUES ('00000000-0000-0000-0000-000000000062','00000000-0000-0000-0000-000000000061','00000000-0000-0000-0000-0000000000d1');
INSERT INTO exam_subjects SELECT '00000000-0000-0000-0000-000000000063','00000000-0000-0000-0000-000000000062','00000000-0000-0000-0000-000000000051', id FROM grading_profiles LIMIT 1;
INSERT INTO exam_components VALUES ('00000000-0000-0000-0000-000000000064','00000000-0000-0000-0000-000000000063','Exam',60,100);
SELECT pg_temp.rejects('mark above the maximum', $q$INSERT INTO marks (exam_component_id, enrollment_id, score) VALUES ('00000000-0000-0000-0000-000000000064','00000000-0000-0000-0000-0000000000f1',101)$q$);
SELECT pg_temp.ok('valid mark', $q$INSERT INTO marks (exam_component_id, enrollment_id, score) VALUES ('00000000-0000-0000-0000-000000000064','00000000-0000-0000-0000-0000000000f1',72)$q$);
SELECT pg_temp.rejects('skipping review', $q$UPDATE examinations SET status='published'$q$);
UPDATE examinations SET status='marks_entry';
UPDATE examinations SET status='review';
SELECT pg_temp.rejects('publishing with weights under 100', $q$UPDATE examinations SET status='published'$q$);
INSERT INTO exam_components VALUES ('00000000-0000-0000-0000-000000000065','00000000-0000-0000-0000-000000000063','CA',40,100);
SELECT pg_temp.ok('publish', $q$UPDATE examinations SET status='published'$q$);
SELECT pg_temp.rejects('editing a published mark', $q$UPDATE marks SET score=90$q$);
SELECT pg_temp.ok('open a correction', $q$UPDATE examinations SET status='correction'$q$);
SELECT pg_temp.ok('edit during correction', $q$UPDATE marks SET score=75$q$);

INSERT INTO result_publications (id, examination_id, version, published_by) VALUES ('00000000-0000-0000-0000-000000000071','00000000-0000-0000-0000-000000000061',1,'00000000-0000-0000-0000-0000000000a1');
INSERT INTO report_cards (publication_id, enrollment_id) VALUES ('00000000-0000-0000-0000-000000000071','00000000-0000-0000-0000-0000000000f1');
SELECT pg_temp.rejects('rewriting a report card', $q$UPDATE report_cards SET average_score=99$q$);
SELECT pg_temp.ok('superseding a report card', $q$UPDATE report_cards SET is_latest=false$q$);

INSERT INTO fee_categories VALUES ('00000000-0000-0000-0000-000000000081','Tuition');
INSERT INTO student_invoices (id, enrollment_id, student_id, academic_term_id) VALUES ('00000000-0000-0000-0000-000000000082','00000000-0000-0000-0000-0000000000f1','00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-0000000000c1');
SELECT pg_temp.rejects('issuing an empty invoice', $q$UPDATE student_invoices SET status='issued'$q$);
INSERT INTO invoice_items (invoice_id, fee_category_id, description, amount) VALUES ('00000000-0000-0000-0000-000000000082','00000000-0000-0000-0000-000000000081','Tuition',100000);
UPDATE student_invoices SET status='issued';
SELECT pg_temp.rejects('changing an issued invoice item', $q$UPDATE invoice_items SET amount=1$q$);

SELECT pg_temp.ok('mobile money payment', $q$INSERT INTO payments (id, idempotency_key, student_id, amount, method, reference, received_by) VALUES ('00000000-0000-0000-0000-000000000091', gen_random_uuid(),'00000000-0000-0000-0000-0000000000e1',120000,'airtel_money','TX123','00000000-0000-0000-0000-0000000000a1')$q$);
SELECT pg_temp.eq('receipt issued automatically','SELECT count(*) FROM receipts','1');
SELECT pg_temp.rejects('same reference twice (any case)', $q$INSERT INTO payments (idempotency_key, student_id, amount, method, reference, received_by) VALUES (gen_random_uuid(),'00000000-0000-0000-0000-0000000000e1',5,'airtel_money',' tx123 ','00000000-0000-0000-0000-0000000000a1')$q$);
SELECT pg_temp.rejects('mobile money without a reference', $q$INSERT INTO payments (idempotency_key, student_id, amount, method, received_by) VALUES (gen_random_uuid(),'00000000-0000-0000-0000-0000000000e1',5,'tnm_mpamba','00000000-0000-0000-0000-0000000000a1')$q$);
SELECT pg_temp.rejects('over-allocating an invoice', $q$INSERT INTO payment_allocations (payment_id, invoice_id, amount) VALUES ('00000000-0000-0000-0000-000000000091','00000000-0000-0000-0000-000000000082',100001)$q$);
SELECT pg_temp.ok('allocate', $q$INSERT INTO payment_allocations (payment_id, invoice_id, amount) VALUES ('00000000-0000-0000-0000-000000000091','00000000-0000-0000-0000-000000000082',100000)$q$);
SELECT pg_temp.eq('balance is derived','SELECT balance FROM invoice_balances','0.00');
SELECT pg_temp.eq('overpayment kept as credit','SELECT unallocated FROM payment_credits','20000.00');
INSERT INTO refunds (payment_id, amount, reason, created_by) VALUES ('00000000-0000-0000-0000-000000000091',30000,'test','00000000-0000-0000-0000-0000000000a1');
SELECT pg_temp.rejects('refunding more than the credit', $q$UPDATE refunds SET status='approved', approved_by='00000000-0000-0000-0000-0000000000a1'$q$);
SELECT pg_temp.rejects('editing a payment', $q$UPDATE payments SET amount=1$q$);
SELECT pg_temp.rejects('reversing without a reversal record', $q$UPDATE payments SET status='reversed'$q$);
SELECT pg_temp.ok('reverse a payment', $q$INSERT INTO payment_reversals (payment_id, reason, approved_by) VALUES ('00000000-0000-0000-0000-000000000091','wrong student','00000000-0000-0000-0000-0000000000a1')$q$);
SELECT pg_temp.eq('balance restored','SELECT balance FROM invoice_balances','100000.00');
ROLLBACK;
