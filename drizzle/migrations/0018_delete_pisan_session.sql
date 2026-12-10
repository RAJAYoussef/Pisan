CREATE FUNCTION public.delete_pisan_session(p_hash text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM 1
  FROM public.learning_sessions
  WHERE token_hash = p_hash
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  DELETE FROM public.class_members WHERE token_hash = p_hash;
  DELETE FROM public.skill_runs WHERE token_hash = p_hash;
  DELETE FROM public.fraction_learning_journal WHERE token_hash = p_hash;
  DELETE FROM public.learning_sessions WHERE token_hash = p_hash;

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_pisan_session(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_pisan_session(text) TO service_role;