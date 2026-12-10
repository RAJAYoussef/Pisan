-- 1) Shared classes (co-teachers)
CREATE TABLE public.class_teachers (
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
  added_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (class_id, teacher_id)
);
CREATE INDEX class_teachers_teacher_id_idx ON public.class_teachers (teacher_id);

REVOKE ALL ON public.class_teachers FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.class_teachers TO authenticated;
GRANT ALL ON public.class_teachers TO service_role;

ALTER TABLE public.class_teachers ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.pisan_teaches(p_class uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM classes WHERE id = p_class AND teacher_id = auth.uid())
      OR EXISTS (SELECT 1 FROM class_teachers WHERE class_id = p_class AND teacher_id = auth.uid());
$$;

REVOKE ALL ON FUNCTION public.pisan_teaches(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pisan_teaches(uuid) TO authenticated, service_role;

CREATE POLICY class_teachers_read ON public.class_teachers
  FOR SELECT TO authenticated
  USING (
    teacher_id = (SELECT auth.uid())
    OR EXISTS (SELECT 1 FROM public.classes c WHERE c.id = class_teachers.class_id AND c.teacher_id = (SELECT auth.uid()))
  );

CREATE POLICY class_teachers_owner_insert ON public.class_teachers
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.classes c WHERE c.id = class_teachers.class_id AND c.teacher_id = (SELECT auth.uid()))
  );

CREATE POLICY class_teachers_owner_delete ON public.class_teachers
  FOR DELETE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.classes c WHERE c.id = class_teachers.class_id AND c.teacher_id = (SELECT auth.uid()))
  );

CREATE POLICY class_coteacher_read ON public.classes
  FOR SELECT TO authenticated
  USING (public.pisan_teaches(id));

ALTER POLICY class_assignments_teacher_all ON public.class_assignments
  USING (public.pisan_teaches(class_assignments.class_id))
  WITH CHECK (public.pisan_teaches(class_assignments.class_id));

ALTER POLICY class_tests_teacher_all ON public.class_tests
  USING (public.pisan_teaches(class_tests.class_id))
  WITH CHECK (public.pisan_teaches(class_tests.class_id));

ALTER POLICY member_teacher_read ON public.class_members
  USING (public.pisan_teaches(class_members.class_id));

ALTER POLICY member_teacher_delete ON public.class_members
  USING (public.pisan_teaches(class_members.class_id));

-- 2) End-of-pilot pupil questionnaire (anonymous)
CREATE TABLE public.class_surveys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  open boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX class_surveys_class_id_idx ON public.class_surveys (class_id);

REVOKE ALL ON public.class_surveys FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.class_surveys TO authenticated;
GRANT ALL ON public.class_surveys TO service_role;

ALTER TABLE public.class_surveys ENABLE ROW LEVEL SECURITY;

CREATE POLICY class_surveys_teacher_all ON public.class_surveys
  FOR ALL TO authenticated
  USING (public.pisan_teaches(class_id))
  WITH CHECK (public.pisan_teaches(class_id));

CREATE TABLE public.survey_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id uuid NOT NULL REFERENCES public.class_surveys(id) ON DELETE CASCADE,
  respondent text NOT NULL CHECK (respondent ~ '^[a-f0-9]{64}$'),
  answers jsonb NOT NULL CHECK (jsonb_typeof(answers) = 'object' AND pg_column_size(answers) < 4000),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (survey_id, respondent)
);

REVOKE ALL ON public.survey_responses FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.survey_responses TO service_role;

ALTER TABLE public.survey_responses ENABLE ROW LEVEL SECURITY;

-- 3) Error reports from the "Explain" level
ALTER TABLE public.question_reports DROP CONSTRAINT question_reports_context_check;
ALTER TABLE public.question_reports ADD CONSTRAINT question_reports_context_check
  CHECK (context IN ('pathway','review','placement','explain','other'));