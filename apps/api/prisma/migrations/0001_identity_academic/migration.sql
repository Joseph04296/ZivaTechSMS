-- Ziva Edu baseline 1/4: identity, school structure, students, staff.
-- Plain PostgreSQL 15+. Authorisation is enforced by the Express API.

CREATE FUNCTION set_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at := now(); RETURN NEW; END $$;

CREATE FUNCTION forbid_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION '% records cannot be changed or deleted', TG_TABLE_NAME; END $$;

CREATE TABLE document_sequences (
  kind text NOT NULL,
  year int NOT NULL,
  last_value int NOT NULL,
  PRIMARY KEY (kind, year)
);

CREATE FUNCTION next_document_number(p_kind text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE y int := extract(year FROM now() AT TIME ZONE 'Africa/Blantyre'); n int;
BEGIN
  INSERT INTO document_sequences AS d VALUES (p_kind, y, 1)
  ON CONFLICT (kind, year) DO UPDATE SET last_value = d.last_value + 1
  RETURNING last_value INTO n;
  RETURN p_kind || '-' || y || '-' || lpad(n::text, greatest(5, length(n::text)), '0');
END $$;

-- Identity and access
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  username text,
  email text,
  phone text,
  password_hash text,
  must_change_password boolean NOT NULL DEFAULT true,
  is_active boolean NOT NULL DEFAULT true,
  failed_login_count int NOT NULL DEFAULT 0,
  locked_until timestamptz,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (num_nonnulls(username, email, phone) > 0)
);
CREATE UNIQUE INDEX users_username_key ON users (lower(username));
CREATE UNIQUE INDEX users_email_key ON users (lower(email));
CREATE UNIQUE INDEX users_phone_key ON users (phone);

CREATE TABLE roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  is_system boolean NOT NULL DEFAULT false
);
CREATE TABLE permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  description text NOT NULL
);
CREATE TABLE role_permissions (
  role_id uuid NOT NULL REFERENCES roles ON DELETE CASCADE,
  permission_id uuid NOT NULL REFERENCES permissions ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);
CREATE TABLE user_roles (
  user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES roles ON DELETE RESTRICT,
  assigned_by uuid REFERENCES users,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role_id)
);
CREATE TABLE user_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  ip_address inet,
  user_agent text,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON user_sessions (user_id);
CREATE TABLE password_reset_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  delivery_method text NOT NULL CHECK (delivery_method IN ('phone','email','admin')),
  attempts int NOT NULL DEFAULT 0,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_by uuid REFERENCES users,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON password_reset_tokens (user_id);
CREATE TABLE audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users,
  action text NOT NULL,
  entity_type text,
  entity_id uuid,
  old_values jsonb,
  new_values jsonb,
  ip_address inet,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON audit_logs (entity_type, entity_id);
CREATE INDEX ON audit_logs (created_at);
CREATE TRIGGER audit_logs_append_only BEFORE UPDATE OR DELETE ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION forbid_change();

-- School and academic structure
CREATE TABLE school_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  school_name text NOT NULL,
  motto text,
  address text,
  phone text,
  email text,
  logo_url text,
  registration_number text,
  currency char(3) NOT NULL DEFAULT 'MWK',
  timezone text NOT NULL DEFAULT 'Africa/Blantyre',
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE academic_years (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  start_date date NOT NULL,
  end_date date NOT NULL,
  is_current boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date > start_date)
);
CREATE UNIQUE INDEX one_current_year ON academic_years (is_current) WHERE is_current;
CREATE TABLE academic_terms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year_id uuid NOT NULL REFERENCES academic_years,
  name text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  is_current boolean NOT NULL DEFAULT false,
  UNIQUE (academic_year_id, name),
  UNIQUE (id, academic_year_id),
  CHECK (end_date > start_date)
);
CREATE UNIQUE INDEX one_current_term ON academic_terms (is_current) WHERE is_current;
CREATE TABLE classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  level int NOT NULL,
  education_level text NOT NULL CHECK (education_level IN ('primary','secondary'))
);
CREATE TABLE class_streams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES classes,
  name text NOT NULL,
  UNIQUE (class_id, name),
  UNIQUE (id, class_id)
);
CREATE TABLE subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE class_subjects (
  class_id uuid NOT NULL REFERENCES classes,
  subject_id uuid NOT NULL REFERENCES subjects,
  is_core boolean NOT NULL DEFAULT false,
  PRIMARY KEY (class_id, subject_id)
);

-- Staff
CREATE TABLE departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE
);
CREATE TABLE staff (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES users,
  staff_number text UNIQUE,
  first_name text NOT NULL,
  last_name text NOT NULL,
  gender text CHECK (gender IN ('male','female')),
  phone text,
  email text,
  qualification text,
  position text,
  department_id uuid REFERENCES departments,
  employment_date date,
  employment_status text NOT NULL DEFAULT 'active'
    CHECK (employment_status IN ('active','on_leave','suspended','terminated')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE class_teachers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id uuid NOT NULL REFERENCES staff,
  academic_year_id uuid NOT NULL REFERENCES academic_years,
  class_id uuid NOT NULL REFERENCES classes,
  class_stream_id uuid,
  FOREIGN KEY (class_stream_id, class_id) REFERENCES class_streams (id, class_id),
  UNIQUE NULLS NOT DISTINCT (academic_year_id, class_id, class_stream_id)
);
CREATE TABLE teacher_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id uuid NOT NULL REFERENCES staff,
  academic_year_id uuid NOT NULL REFERENCES academic_years,
  class_id uuid NOT NULL REFERENCES classes,
  class_stream_id uuid,
  subject_id uuid NOT NULL REFERENCES subjects,
  FOREIGN KEY (class_stream_id, class_id) REFERENCES class_streams (id, class_id),
  UNIQUE NULLS NOT DISTINCT (staff_id, academic_year_id, class_id, class_stream_id, subject_id)
);

-- Students and guardians
CREATE TABLE students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admission_number text NOT NULL UNIQUE DEFAULT next_document_number('ADM'),
  user_id uuid UNIQUE REFERENCES users,
  first_name text NOT NULL,
  last_name text NOT NULL,
  other_names text,
  gender text CHECK (gender IN ('male','female')),
  date_of_birth date,
  address text,
  medical_notes text,
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active','withdrawn','transferred','graduated')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON students (last_name, first_name);
CREATE TABLE guardians (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES users,
  full_name text NOT NULL,
  phone text,
  alternate_phone text,
  email text,
  address text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON guardians (phone);
CREATE TABLE student_guardians (
  student_id uuid NOT NULL REFERENCES students ON DELETE CASCADE,
  guardian_id uuid NOT NULL REFERENCES guardians ON DELETE CASCADE,
  relationship text NOT NULL,
  is_primary boolean NOT NULL DEFAULT false,
  receives_messages boolean NOT NULL DEFAULT true,
  PRIMARY KEY (student_id, guardian_id)
);
CREATE UNIQUE INDEX one_primary_guardian ON student_guardians (student_id) WHERE is_primary;
CREATE INDEX ON student_guardians (guardian_id);
CREATE TABLE student_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students,
  academic_year_id uuid NOT NULL REFERENCES academic_years,
  class_id uuid NOT NULL REFERENCES classes,
  class_stream_id uuid,
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active','moved','promoted','repeated','completed','withdrawn')),
  start_date date NOT NULL DEFAULT current_date,
  end_date date,
  FOREIGN KEY (class_stream_id, class_id) REFERENCES class_streams (id, class_id),
  CHECK (end_date IS NULL OR end_date >= start_date)
);
-- History is kept: a stream change closes one row ('moved') and opens another.
CREATE UNIQUE INDEX one_active_enrollment ON student_enrollments (student_id, academic_year_id)
  WHERE status = 'active';
CREATE INDEX ON student_enrollments (academic_year_id, class_id, class_stream_id);
