ALTER TABLE public.class_assignments DROP CONSTRAINT class_assignments_level_check;
ALTER TABLE public.class_assignments ADD CONSTRAINT class_assignments_level_check CHECK (level BETWEEN 1 AND 4);