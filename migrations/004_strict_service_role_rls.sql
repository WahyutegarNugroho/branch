-- Migration 004: Strict service-role enforcement for domain_verified and analytics writes
-- Prerequisite: SUPABASE_SERVICE_ROLE_KEY must be configured in server environment (.env.local / hosting).

CREATE OR REPLACE FUNCTION public.protect_profile_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF current_setting('role', true) = 'service_role' OR current_user = 'postgres' THEN
    RETURN NEW;
  END IF;

  IF NEW.role IS DISTINCT FROM OLD.role THEN
    RAISE EXCEPTION 'Cannot modify privileged column: role';
  END IF;

  IF NEW.plan IS DISTINCT FROM OLD.plan THEN
    RAISE EXCEPTION 'Cannot modify privileged column: plan';
  END IF;

  IF NEW.domain_verified = true AND OLD.domain_verified IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Cannot self-verify custom domain outside verification endpoint';
  END IF;

  RETURN NEW;
END;
$$;

-- Restrict analytics writes strictly to server-side service_role
DROP POLICY IF EXISTS "Allow public to insert analytics" ON analytics;
