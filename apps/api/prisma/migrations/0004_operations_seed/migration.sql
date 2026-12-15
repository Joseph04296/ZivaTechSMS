-- Ziva Edu baseline 4/4: communication, files, jobs, seed data.

CREATE TABLE announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text NOT NULL,
  audience text NOT NULL CHECK (audience IN ('all','staff','parents','students','class')),
  class_id uuid REFERENCES classes,
  published_at timestamptz,
  created_by uuid NOT NULL REFERENCES users,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((audience = 'class') = (class_id IS NOT NULL))
);
CREATE TABLE notification_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  channel text NOT NULL CHECK (channel IN ('sms','email','in_app')),
  body text NOT NULL
);
-- Guardians can be messaged by SMS without having a login.
CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users,
  guardian_id uuid REFERENCES guardians,
  channel text NOT NULL CHECK (channel IN ('sms','email','in_app')),
  destination text,
  title text,
  body text NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (num_nonnulls(user_id, guardian_id) = 1),
  CHECK (channel = 'in_app' OR destination IS NOT NULL),
  CHECK (channel <> 'in_app' OR user_id IS NOT NULL)
);
CREATE INDEX ON notifications (user_id, read_at);
CREATE TABLE notification_delivery_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id uuid NOT NULL REFERENCES notifications ON DELETE CASCADE,
  provider text NOT NULL,
  provider_reference text,
  status text NOT NULL CHECK (status IN ('queued','sent','delivered','failed')),
  error_message text,
  attempted_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON notification_delivery_attempts (notification_id);
CREATE TABLE file_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  storage_key text NOT NULL UNIQUE,
  file_name text NOT NULL,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes >= 0),
  uploaded_by uuid NOT NULL REFERENCES users,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE student_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students ON DELETE CASCADE,
  file_attachment_id uuid NOT NULL REFERENCES file_attachments,
  document_type text NOT NULL
);
CREATE TABLE import_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requested_by uuid NOT NULL REFERENCES users,
  file_attachment_id uuid NOT NULL REFERENCES file_attachments,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','completed','failed')),
  error_summary jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE data_export_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requested_by uuid NOT NULL REFERENCES users,
  export_type text NOT NULL,
  file_attachment_id uuid REFERENCES file_attachments,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','completed','failed')),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE system_settings (
  setting_key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_by uuid REFERENCES users,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DO $$ DECLARE t text;
BEGIN
  FOR t IN SELECT c.table_name FROM information_schema.columns c JOIN information_schema.tables tb
      USING (table_schema, table_name)
     WHERE c.table_schema = current_schema() AND c.column_name = 'updated_at' AND tb.table_type = 'BASE TABLE' LOOP
    EXECUTE format('CREATE TRIGGER set_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()', t);
  END LOOP;
END $$;

INSERT INTO school_settings (school_name) VALUES ('New School');

INSERT INTO roles (name, description, is_system) VALUES
  ('admin','School administrator',true), ('headteacher','Reviews and publishes results, approves fee changes',true),
  ('bursar','Fees and payments',true), ('teacher','Assigned classes only',true),
  ('parent','Own children only',true), ('student','Own records only',true);

INSERT INTO permissions (code, description)
SELECT code, initcap(replace(replace(code,'.',' '),'_',' ')) FROM unnest(ARRAY[
 'users.manage','settings.manage','audit.view',
 'student.view','student.create','student.edit','student.import',
 'staff.view','staff.manage',
 'exam.view','exam.manage','exam.enter_marks','exam.publish','exam.correct','grading.manage',
 'attendance.view','attendance.record',
 'fees.view','fees.manage','payment.record','payment.reverse','fees.approve_adjustment','refund.approve',
 'timetable.view','timetable.manage','announcement.manage','notification.send',
 'reports.view','data.export']) AS code;

-- Scope (assigned classes, own children) is enforced in the API, not by these grants.
INSERT INTO role_permissions
SELECT r.id, p.id FROM roles r JOIN permissions p ON
     r.name = 'admin'
  OR (r.name = 'headteacher' AND p.code IN ('student.view','staff.view','exam.view','exam.manage','exam.publish',
       'exam.correct','grading.manage','attendance.view','fees.view','fees.approve_adjustment','refund.approve',
       'payment.reverse','timetable.view','timetable.manage','announcement.manage','notification.send','reports.view','audit.view'))
  OR (r.name = 'bursar' AND p.code IN ('student.view','fees.view','fees.manage','payment.record','reports.view'))
  OR (r.name = 'teacher' AND p.code IN ('student.view','exam.view','exam.enter_marks','attendance.view',
       'attendance.record','timetable.view','reports.view'));

-- Editable examples, not official boundaries.
WITH g AS (INSERT INTO grading_profiles (name) VALUES ('Example percentage scale') RETURNING id)
INSERT INTO grade_bands (grading_profile_id, min_score, grade, remark, is_pass, is_credit)
SELECT g.id, v.* FROM g, (VALUES
  (80,'Distinction','Excellent',true,true), (70,'Credit A','Very good',true,true),
  (60,'Credit B','Good',true,true), (50,'Pass','Satisfactory',true,false),
  (40,'Weak Pass','Needs improvement',true,false), (0,'Fail','Unsatisfactory',false,false)) v;
