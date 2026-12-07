-- Migration 005: Security hardening for profile triggers, PostgREST CHECK constraints,
-- RPC privilege revocation, storage bucket limits, and analytics link ownership.

-- 1. Lock down migration tracking table
REVOKE ALL ON TABLE public._migrations FROM PUBLIC, anon, authenticated;
ALTER TABLE public._migrations ENABLE ROW LEVEL SECURITY;

-- 2. Harden handle_new_user() and ensure signup trigger exists on auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  base_username TEXT;
BEGIN
  base_username := LOWER(REGEXP_REPLACE(
    COALESCE(NEW.raw_user_meta_data->>'username', 'user_' || SUBSTRING(NEW.id::TEXT, 1, 8)),
    '[^a-z0-9_-]',
    '',
    'g'
  ));
  IF char_length(base_username) < 3 OR base_username IN (
    'admin','api','dashboard','login','register','auth','settings',
    'appearance','analytics','static','assets','cdn','www','support','help','test'
  ) THEN
    base_username := 'user_' || SUBSTRING(NEW.id::TEXT, 1, 8);
  END IF;

  INSERT INTO public.profiles (id, username, full_name, avatar_url)
  VALUES (
    NEW.id,
    LEFT(base_username, 30),
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_trigger t
    JOIN pg_class c ON c.oid = t.tgrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'auth'
      AND c.relname = 'users'
      AND t.tgname = 'on_auth_user_created'
  ) THEN
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW
      EXECUTE FUNCTION public.handle_new_user();
  END IF;
END $$;

-- 3. Protect privileged profile columns on BOTH INSERT and UPDATE + reset domain_verified on custom_domain swap
CREATE OR REPLACE FUNCTION public.protect_profile_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF current_setting('role', true) = 'service_role' OR current_user = 'postgres' THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.role IS DISTINCT FROM 'user' THEN
      RAISE EXCEPTION 'Cannot set privileged column: role';
    END IF;
    IF NEW.plan IS DISTINCT FROM 'free' THEN
      RAISE EXCEPTION 'Cannot set privileged column: plan';
    END IF;
    IF NEW.domain_verified IS DISTINCT FROM false THEN
      RAISE EXCEPTION 'Cannot self-verify custom domain on profile creation';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.role IS DISTINCT FROM OLD.role THEN
    RAISE EXCEPTION 'Cannot modify privileged column: role';
  END IF;

  IF NEW.plan IS DISTINCT FROM OLD.plan THEN
    RAISE EXCEPTION 'Cannot modify privileged column: plan';
  END IF;

  IF NEW.custom_domain IS DISTINCT FROM OLD.custom_domain THEN
    IF NEW.domain_verified = true AND OLD.domain_verified IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'Cannot self-verify custom domain outside verification endpoint';
    END IF;
    NEW.domain_verified := false;
  ELSIF NEW.domain_verified = true AND OLD.domain_verified IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Cannot self-verify custom domain outside verification endpoint';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_privileged_columns ON public.profiles;
CREATE TRIGGER trg_protect_profile_privileged_columns
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_privileged_columns();

-- 4. Harden bulk_reorder_* RPCs with search_path and array validation
CREATE OR REPLACE FUNCTION public.bulk_reorder_links(p_items JSONB)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  item JSONB;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) > 200 THEN
    RAISE EXCEPTION 'Invalid reorder payload';
  END IF;

  FOR item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    UPDATE public.links
    SET sort_order = (item->>'sort_order')::INTEGER
    WHERE id = (item->>'id')::UUID
      AND profile_id = auth.uid();
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION public.bulk_reorder_link_images(p_items JSONB)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  item JSONB;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) > 200 THEN
    RAISE EXCEPTION 'Invalid reorder payload';
  END IF;

  FOR item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    UPDATE public.link_images li
    SET sort_order = (item->>'sort_order')::INTEGER
    FROM public.links l
    WHERE li.id = (item->>'id')::UUID
      AND li.link_id = l.id
      AND l.profile_id = auth.uid();
  END LOOP;
END;
$$;

-- 5. Drop residual schema.sql admin policies and revoke unguarded SECURITY DEFINER functions
DROP POLICY IF EXISTS "Allow admin full access to profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow admin to delete any link" ON public.links;
DROP POLICY IF EXISTS "Allow admin to view all analytics" ON public.analytics;

DO $$
BEGIN
  IF to_regprocedure('public.delete_old_analytics()') IS NOT NULL THEN
    REVOKE ALL ON FUNCTION public.delete_old_analytics() FROM PUBLIC, anon, authenticated;
    ALTER FUNCTION public.delete_old_analytics() SET search_path = public, pg_temp;
  END IF;
  IF to_regprocedure('public.is_admin(uuid)') IS NOT NULL THEN
    REVOKE ALL ON FUNCTION public.is_admin(uuid) FROM PUBLIC, anon;
    ALTER FUNCTION public.is_admin(uuid) SET search_path = public, pg_temp;
  END IF;
  IF to_regprocedure('public.exec_sql(text)') IS NOT NULL THEN
    REVOKE ALL ON FUNCTION public.exec_sql(text) FROM PUBLIC, anon, authenticated;
    ALTER FUNCTION public.exec_sql(text) SET search_path = public, pg_temp;
  END IF;
END $$;

-- 6. Enforce DB CHECK constraints (NOT VALID so new writes cannot bypass Zod rules via PostgREST)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_username_format_chk') THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_username_format_chk
      CHECK (username ~ '^[a-z0-9_-]{3,30}$') NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_username_blacklist_chk') THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_username_blacklist_chk
      CHECK (LOWER(username) NOT IN (
        'admin','api','dashboard','login','register','auth','settings',
        'appearance','analytics','static','assets','cdn','www','support','help','test'
      )) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_text_color_hex_chk') THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_text_color_hex_chk
      CHECK (text_color IS NULL OR text_color = '' OR text_color ~ '^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$') NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_custom_domain_fmt_chk') THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_custom_domain_fmt_chk
      CHECK (custom_domain IS NULL OR custom_domain = '' OR (
        char_length(custom_domain) <= 253
        AND custom_domain ~* '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$'
      )) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_glass_blur_chk') THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_glass_blur_chk
      CHECK (glass_blur IS NULL OR (glass_blur >= 0 AND glass_blur <= 40)) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_glass_opacity_chk') THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_glass_opacity_chk
      CHECK (glass_opacity IS NULL OR (glass_opacity >= 0 AND glass_opacity <= 100)) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'links_text_color_hex_chk') THEN
    ALTER TABLE public.links
      ADD CONSTRAINT links_text_color_hex_chk
      CHECK (text_color IS NULL OR text_color = '' OR text_color ~ '^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$') NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'links_icon_color_hex_chk') THEN
    ALTER TABLE public.links
      ADD CONSTRAINT links_icon_color_hex_chk
      CHECK (icon_color IS NULL OR icon_color = '' OR icon_color ~ '^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$') NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'links_spotlight_color_hex_chk') THEN
    ALTER TABLE public.links
      ADD CONSTRAINT links_spotlight_color_hex_chk
      CHECK (spotlight_color IS NULL OR spotlight_color = '' OR spotlight_color ~ '^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$') NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'links_bg_color_hex_chk') THEN
    ALTER TABLE public.links
      ADD CONSTRAINT links_bg_color_hex_chk
      CHECK (bg_color IS NULL OR bg_color = '' OR bg_color ~ '^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$') NOT VALID;
  END IF;
END $$;

-- 7. Enforce link_id belongs to profile_id on analytics INSERT
CREATE OR REPLACE FUNCTION public.validate_analytics_link_ownership()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.link_id IS NOT NULL THEN
    PERFORM 1
    FROM public.links l
    WHERE l.id = NEW.link_id
      AND l.profile_id = NEW.profile_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'link_id does not belong to profile_id';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_analytics_link_ownership ON public.analytics;
CREATE TRIGGER trg_validate_analytics_link_ownership
  BEFORE INSERT ON public.analytics
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_analytics_link_ownership();

-- 8. Harden Storage buckets (5 MB limit & image MIME allowlist) and objects RLS
UPDATE storage.buckets
SET file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']
WHERE id IN ('avatars', 'backgrounds');

DROP POLICY IF EXISTS "Allow public read storage backgrounds" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read storage avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to upload own backgrounds" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to upload own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to delete own backgrounds" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to delete own avatars" ON storage.objects;

CREATE POLICY "Allow users to upload own backgrounds"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'backgrounds'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND LOWER(storage.extension(name)) IN ('jpg', 'jpeg', 'png', 'webp')
  );

CREATE POLICY "Allow users to upload own avatars"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND LOWER(storage.extension(name)) IN ('jpg', 'jpeg', 'png', 'webp')
  );

CREATE POLICY "Allow users to delete own backgrounds"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'backgrounds' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Allow users to delete own avatars"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
