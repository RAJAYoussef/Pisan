REVOKE ALL ON public.class_assignments FROM anon;
REVOKE ALL ON public.class_assignments FROM authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.class_assignments TO authenticated;