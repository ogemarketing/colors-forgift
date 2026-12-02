CREATE OR REPLACE FUNCTION public.handle_new_user_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF lower(coalesce(NEW.email, '')) = 'youstinagirgis17@gmail.com'
     AND NOT EXISTS (
       SELECT 1
       FROM public.user_roles
       WHERE user_id = NEW.id
         AND role = 'admin'::public.app_role
     ) THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin'::public.app_role);
  END IF;
  RETURN NEW;
END
$function$;