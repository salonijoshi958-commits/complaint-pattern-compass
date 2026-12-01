DROP POLICY IF EXISTS "Anyone can track shared complaint status" ON public.complaints;
REVOKE UPDATE ON public.complaints FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.set_complaint_status(p_id bigint, p_status text)
RETURNS SETOF public.complaints
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_status NOT IN ('Open', 'In Progress', 'Resolved') THEN
    RAISE EXCEPTION 'Invalid status';
  END IF;
  RETURN QUERY
    UPDATE public.complaints SET status = p_status WHERE id = p_id RETURNING *;
END;
$$;

REVOKE ALL ON FUNCTION public.set_complaint_status(bigint, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_complaint_status(bigint, text) TO anon, authenticated;