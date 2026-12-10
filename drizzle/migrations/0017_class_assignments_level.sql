ALTER TABLE public.class_assignments
  ADD COLUMN level smallint NOT NULL DEFAULT 1
  CONSTRAINT class_assignments_level_check CHECK (level BETWEEN 1 AND 3);