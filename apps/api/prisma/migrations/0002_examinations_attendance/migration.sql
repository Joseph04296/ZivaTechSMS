-- Ziva Edu baseline 2/4: grading, examinations, report cards, attendance, timetable.

CREATE TABLE grading_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  points_direction text NOT NULL DEFAULT 'higher_is_better'
    CHECK (points_direction IN ('higher_is_better','lower_is_better')),
  is_active boolean NOT NULL DEFAULT true
);
-- A score takes the band with the highest min_score not above it,
-- so bands cannot overlap or leave decimal gaps.
CREATE TABLE grade_bands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  grading_profile_id uuid NOT NULL REFERENCES grading_profiles ON DELETE CASCADE,
  min_score numeric(5,2) NOT NULL CHECK (min_score BETWEEN 0 AND 100),
  grade text NOT NULL,
  points numeric(5,2),
  remark text,
  is_pass boolean NOT NULL,
  is_credit boolean NOT NULL DEFAULT false,
  UNIQUE (grading_profile_id, min_score),
  UNIQUE (grading_profile_id, grade)
);
CREATE TABLE aggregation_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  subjects_to_count int CHECK (subjects_to_count > 0),
  method text NOT NULL CHECK (method IN ('best_n','all_subjects','required_plus_best_n')),
  value_used text NOT NULL DEFAULT 'score' CHECK (value_used IN ('score','points')),
  direction text NOT NULL DEFAULT 'higher_is_better'
    CHECK (direction IN ('higher_is_better','lower_is_better')),
  CHECK (method = 'all_subjects' OR subjects_to_count IS NOT NULL)
);
CREATE TABLE aggregation_rules (
  aggregation_profile_id uuid NOT NULL REFERENCES aggregation_profiles ON DELETE CASCADE,
  subject_id uuid NOT NULL REFERENCES subjects,
  rule text NOT NULL CHECK (rule IN ('required','exclude')),
  PRIMARY KEY (aggregation_profile_id, subject_id)
);
CREATE TABLE qualification_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  group_logic text NOT NULL DEFAULT 'all_groups' CHECK (group_logic IN ('all_groups','any_group'))
);
CREATE TABLE qualification_conditions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  qualification_profile_id uuid NOT NULL REFERENCES qualification_profiles ON DELETE CASCADE,
  group_index int NOT NULL DEFAULT 1,
  condition_type text NOT NULL CHECK (condition_type IN
    ('min_passed_subjects','min_credits','required_subject_passed','required_subject_with_credit','max_aggregate','min_aggregate')),
  subject_id uuid REFERENCES subjects,
  threshold numeric(7,2),
  CHECK (CASE WHEN condition_type LIKE 'required_%' THEN subject_id IS NOT NULL
              ELSE threshold IS NOT NULL END)
);

CREATE TABLE examinations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  academic_year_id uuid NOT NULL REFERENCES academic_years,
  academic_term_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','marks_entry','review','published','correction','archived')),
  created_by uuid REFERENCES users,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (academic_term_id, academic_year_id) REFERENCES academic_terms (id, academic_year_id),
  UNIQUE (academic_term_id, name)
);
CREATE TABLE exam_classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  examination_id uuid NOT NULL REFERENCES examinations ON DELETE CASCADE,
  class_id uuid NOT NULL REFERENCES classes,
  aggregation_profile_id uuid REFERENCES aggregation_profiles,
  qualification_profile_id uuid REFERENCES qualification_profiles,
  UNIQUE (examination_id, class_id)
);
CREATE TABLE exam_subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_class_id uuid NOT NULL REFERENCES exam_classes ON DELETE CASCADE,
  subject_id uuid NOT NULL REFERENCES subjects,
  grading_profile_id uuid NOT NULL REFERENCES grading_profiles,
  UNIQUE (exam_class_id, subject_id)
);
-- e.g. "Continuous assessment 40%" + "Exam 60%". One component at 100% is fine.
CREATE TABLE exam_components (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_subject_id uuid NOT NULL REFERENCES exam_subjects ON DELETE CASCADE,
  name text NOT NULL,
  weight_pct numeric(5,2) NOT NULL CHECK (weight_pct > 0 AND weight_pct <= 100),
  max_score numeric(6,2) NOT NULL DEFAULT 100 CHECK (max_score > 0),
  UNIQUE (exam_subject_id, name)
);
CREATE TABLE marks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_component_id uuid NOT NULL REFERENCES exam_components,
  enrollment_id uuid NOT NULL REFERENCES student_enrollments,
  score numeric(6,2),
  is_absent boolean NOT NULL DEFAULT false,
  entered_by uuid REFERENCES users,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (exam_component_id, enrollment_id),
  CHECK (is_absent = (score IS NULL))
);
CREATE INDEX ON marks (enrollment_id);

CREATE FUNCTION exam_is_locked(p_exam uuid) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE s text;
BEGIN
  -- Row lock stops a mark being written while the exam is being published.
  SELECT status INTO s FROM examinations WHERE id = p_exam FOR SHARE;
  RETURN coalesce(s IN ('published','archived'), false);
END $$;

CREATE FUNCTION guard_exam_setup() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE r record; v_exam uuid;
BEGIN
  FOR r IN SELECT to_jsonb(OLD) AS j WHERE TG_OP <> 'INSERT'
           UNION ALL SELECT to_jsonb(NEW) WHERE TG_OP <> 'DELETE' LOOP
    IF TG_TABLE_NAME = 'exam_classes' THEN
      v_exam := (r.j->>'examination_id')::uuid;
    ELSIF TG_TABLE_NAME = 'exam_subjects' THEN
      SELECT examination_id INTO v_exam FROM exam_classes WHERE id = (r.j->>'exam_class_id')::uuid;
    ELSIF TG_TABLE_NAME = 'exam_components' THEN
      SELECT ec.examination_id INTO v_exam FROM exam_subjects es
        JOIN exam_classes ec ON ec.id = es.exam_class_id WHERE es.id = (r.j->>'exam_subject_id')::uuid;
    ELSE
      SELECT ec.examination_id INTO v_exam FROM exam_components c
        JOIN exam_subjects es ON es.id = c.exam_subject_id
        JOIN exam_classes ec ON ec.id = es.exam_class_id WHERE c.id = (r.j->>'exam_component_id')::uuid;
    END IF;
    IF exam_is_locked(v_exam) THEN
      RAISE EXCEPTION 'Examination is published: open a correction first';
    END IF;
  END LOOP;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER guard BEFORE INSERT OR UPDATE OR DELETE ON exam_classes FOR EACH ROW EXECUTE FUNCTION guard_exam_setup();
CREATE TRIGGER guard BEFORE INSERT OR UPDATE OR DELETE ON exam_subjects FOR EACH ROW EXECUTE FUNCTION guard_exam_setup();
CREATE TRIGGER guard BEFORE INSERT OR UPDATE OR DELETE ON exam_components FOR EACH ROW EXECUTE FUNCTION guard_exam_setup();
CREATE TRIGGER guard BEFORE INSERT OR UPDATE OR DELETE ON marks FOR EACH ROW EXECUTE FUNCTION guard_exam_setup();

CREATE FUNCTION validate_mark() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE c record;
BEGIN
  SELECT comp.max_score, ec.class_id, e.academic_year_id INTO c
    FROM exam_components comp
    JOIN exam_subjects es ON es.id = comp.exam_subject_id
    JOIN exam_classes ec ON ec.id = es.exam_class_id
    JOIN examinations e ON e.id = ec.examination_id
   WHERE comp.id = NEW.exam_component_id;
  IF NEW.score < 0 OR NEW.score > c.max_score THEN
    RAISE EXCEPTION 'Score % is outside 0 to %', NEW.score, c.max_score;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM student_enrollments se WHERE se.id = NEW.enrollment_id
                  AND se.class_id = c.class_id AND se.academic_year_id = c.academic_year_id) THEN
    RAISE EXCEPTION 'Student is not enrolled in the class sitting this examination';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER validate BEFORE INSERT OR UPDATE ON marks FOR EACH ROW EXECUTE FUNCTION validate_mark();

CREATE FUNCTION guard_exam_status() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.status <> 'draft' THEN RAISE EXCEPTION 'Only draft examinations can be deleted'; END IF;
    RETURN OLD;
  END IF;
  IF NEW.status = OLD.status THEN
    IF OLD.status IN ('published','archived') THEN RAISE EXCEPTION 'Examination is locked'; END IF;
    RETURN NEW;
  END IF;
  IF (OLD.status, NEW.status) NOT IN (('draft','marks_entry'), ('marks_entry','review'),
      ('review','marks_entry'), ('review','published'), ('published','correction'),
      ('correction','published'), ('published','archived')) THEN
    RAISE EXCEPTION 'Invalid examination status change: % to %', OLD.status, NEW.status;
  END IF;
  IF NEW.status = 'published' AND EXISTS (
      SELECT 1 FROM exam_subjects es
        JOIN exam_classes ec ON ec.id = es.exam_class_id
        LEFT JOIN exam_components c ON c.exam_subject_id = es.id
       WHERE ec.examination_id = NEW.id
       GROUP BY es.id HAVING coalesce(sum(c.weight_pct), 0) <> 100) THEN
    RAISE EXCEPTION 'Component weights must total 100 for every subject';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER guard_status BEFORE UPDATE OR DELETE ON examinations FOR EACH ROW EXECUTE FUNCTION guard_exam_status();

-- Draft comments are editable; publishing copies them onto the report card.
CREATE TABLE exam_comments (
  examination_id uuid NOT NULL REFERENCES examinations ON DELETE CASCADE,
  enrollment_id uuid NOT NULL REFERENCES student_enrollments,
  teacher_comment text,
  headteacher_comment text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (examination_id, enrollment_id)
);
CREATE TABLE report_card_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  configuration jsonb NOT NULL DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE result_publications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  examination_id uuid NOT NULL REFERENCES examinations,
  version int NOT NULL CHECK (version > 0),
  reason text,
  published_by uuid NOT NULL REFERENCES users,
  published_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (examination_id, version),
  CHECK (version = 1 OR reason IS NOT NULL)
);
CREATE TABLE report_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  publication_id uuid NOT NULL REFERENCES result_publications,
  enrollment_id uuid NOT NULL REFERENCES student_enrollments,
  template_id uuid REFERENCES report_card_templates,
  total_score numeric(8,2),
  average_score numeric(5,2),
  aggregate numeric(8,2),
  position_in_class int,
  position_in_stream int,
  qualified boolean,
  teacher_comment text,
  headteacher_comment text,
  snapshot jsonb NOT NULL DEFAULT '{}',
  is_latest boolean NOT NULL DEFAULT true,
  UNIQUE (publication_id, enrollment_id)
);
CREATE INDEX ON report_cards (enrollment_id);
CREATE TABLE report_card_subjects (
  report_card_id uuid NOT NULL REFERENCES report_cards,
  subject_id uuid NOT NULL REFERENCES subjects,
  subject_name text NOT NULL,
  score numeric(5,2),
  grade text,
  points numeric(5,2),
  position int,
  components jsonb NOT NULL DEFAULT '[]',
  PRIMARY KEY (report_card_id, subject_id)
);
CREATE TRIGGER immutable BEFORE UPDATE OR DELETE ON result_publications FOR EACH ROW EXECUTE FUNCTION forbid_change();
CREATE TRIGGER immutable BEFORE UPDATE OR DELETE ON report_card_subjects FOR EACH ROW EXECUTE FUNCTION forbid_change();
CREATE FUNCTION guard_report_card() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.is_latest AND NOT NEW.is_latest
     AND to_jsonb(NEW) - 'is_latest' = to_jsonb(OLD) - 'is_latest' THEN
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'Published report cards cannot be changed: republish instead';
END $$;
CREATE TRIGGER immutable BEFORE UPDATE OR DELETE ON report_cards FOR EACH ROW EXECUTE FUNCTION guard_report_card();

-- Attendance
CREATE TABLE attendance_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year_id uuid NOT NULL,
  academic_term_id uuid NOT NULL,
  class_id uuid NOT NULL REFERENCES classes,
  class_stream_id uuid,
  session_date date NOT NULL,
  session_label text NOT NULL DEFAULT 'daily',
  recorded_by uuid REFERENCES users,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (academic_term_id, academic_year_id) REFERENCES academic_terms (id, academic_year_id),
  FOREIGN KEY (class_stream_id, class_id) REFERENCES class_streams (id, class_id),
  UNIQUE NULLS NOT DISTINCT (class_id, class_stream_id, session_date, session_label)
);
CREATE INDEX ON attendance_sessions (session_date);
CREATE TABLE student_attendance (
  attendance_session_id uuid NOT NULL REFERENCES attendance_sessions ON DELETE CASCADE,
  enrollment_id uuid NOT NULL REFERENCES student_enrollments,
  status text NOT NULL CHECK (status IN ('present','absent','late','excused')),
  notes text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (attendance_session_id, enrollment_id)
);
CREATE INDEX ON student_attendance (enrollment_id);
CREATE FUNCTION validate_attendance() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM attendance_sessions s JOIN student_enrollments e
      ON e.class_id = s.class_id AND e.academic_year_id = s.academic_year_id
      AND (s.class_stream_id IS NULL OR e.class_stream_id = s.class_stream_id)
      WHERE s.id = NEW.attendance_session_id AND e.id = NEW.enrollment_id) THEN
    RAISE EXCEPTION 'Student does not belong to this attendance register';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER validate BEFORE INSERT OR UPDATE ON student_attendance FOR EACH ROW EXECUTE FUNCTION validate_attendance();
CREATE TABLE staff_attendance (
  staff_id uuid NOT NULL REFERENCES staff,
  attendance_date date NOT NULL,
  status text NOT NULL CHECK (status IN ('present','absent','late','excused','on_leave')),
  check_in_time time,
  check_out_time time,
  notes text,
  PRIMARY KEY (staff_id, attendance_date)
);

-- Timetable
CREATE TABLE classrooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  capacity int CHECK (capacity > 0)
);
CREATE TABLE timetable_periods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  period_order int NOT NULL UNIQUE,
  start_time time NOT NULL,
  end_time time NOT NULL,
  CHECK (end_time > start_time)
);
CREATE TABLE timetable_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_term_id uuid NOT NULL REFERENCES academic_terms,
  day_of_week int NOT NULL CHECK (day_of_week BETWEEN 1 AND 6),
  period_id uuid NOT NULL REFERENCES timetable_periods,
  class_id uuid NOT NULL REFERENCES classes,
  class_stream_id uuid,
  subject_id uuid NOT NULL REFERENCES subjects,
  staff_id uuid REFERENCES staff,
  classroom_id uuid REFERENCES classrooms,
  FOREIGN KEY (class_stream_id, class_id) REFERENCES class_streams (id, class_id),
  UNIQUE NULLS NOT DISTINCT (academic_term_id, day_of_week, period_id, class_id, class_stream_id)
);
-- No teacher or room can be booked twice in one slot.
CREATE UNIQUE INDEX timetable_teacher_slot ON timetable_entries (academic_term_id, day_of_week, period_id, staff_id);
CREATE UNIQUE INDEX timetable_room_slot ON timetable_entries (academic_term_id, day_of_week, period_id, classroom_id);
