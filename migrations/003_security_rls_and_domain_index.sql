-- Migration 003: Security RLS policies, privilege column protection, verified domain uniqueness, and ownership-checked RPCs

-- 1. Unique index on verified custom domains (case-insensitive)
CREATE UNIQUE INDEX IF NOT EXISTS profiles_verified_custom_domain_uidx
  ON profiles (LOWER(custom_domain))
  WHERE custom_domain IS NOT NULL AND domain_verified = true;

-- 2. Protect privileged columns on profiles (role, plan) from non-service-role updates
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

  -- Note: Once SUPABASE_SERVICE_ROLE_KEY is configured in all environments,
  -- uncomment below to prevent client-side self-verification of domain_verified:
  -- IF NEW.domain_verified = true AND OLD.domain_verified IS DISTINCT FROM true THEN
  --   RAISE EXCEPTION 'Cannot self-verify custom domain outside verification endpoint';
  -- END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_privileged_columns ON profiles;
CREATE TRIGGER trg_protect_profile_privileged_columns
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_privileged_columns();

-- 3. Ownership-checked bulk reorder RPCs
CREATE OR REPLACE FUNCTION public.bulk_reorder_links(p_items JSONB)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  item JSONB;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  FOR item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    UPDATE links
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
AS $$
DECLARE
  item JSONB;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  FOR item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    UPDATE link_images li
    SET sort_order = (item->>'sort_order')::INTEGER
    FROM links l
    WHERE li.id = (item->>'id')::UUID
      AND li.link_id = l.id
      AND l.profile_id = auth.uid();
  END LOOP;
END;
$$;

-- 4. Enable Row Level Security across all application tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE links ENABLE ROW LEVEL SECURITY;
ALTER TABLE link_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE themes ENABLE ROW LEVEL SECURITY;

-- Profiles policies
DROP POLICY IF EXISTS "Allow public read profiles" ON profiles;
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Allow user to update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Links policies (block public enumeration of inactive links)
DROP POLICY IF EXISTS "Allow public read links" ON links;
DROP POLICY IF EXISTS "Public active links or own links are viewable" ON links;
CREATE POLICY "Public active links or own links are viewable"
  ON links FOR SELECT
  USING (is_active = true OR auth.uid() = profile_id);

DROP POLICY IF EXISTS "Allow user to insert own links" ON links;
DROP POLICY IF EXISTS "Users can insert own links" ON links;
CREATE POLICY "Users can insert own links"
  ON links FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = profile_id);

DROP POLICY IF EXISTS "Allow user to update own links" ON links;
DROP POLICY IF EXISTS "Users can update own links" ON links;
CREATE POLICY "Users can update own links"
  ON links FOR UPDATE
  TO authenticated
  USING (auth.uid() = profile_id)
  WITH CHECK (auth.uid() = profile_id);

DROP POLICY IF EXISTS "Allow user to delete own links" ON links;
DROP POLICY IF EXISTS "Users can delete own links" ON links;
CREATE POLICY "Users can delete own links"
  ON links FOR DELETE
  TO authenticated
  USING (auth.uid() = profile_id);

-- Link images policies (block public enumeration of inactive link carousels)
DROP POLICY IF EXISTS "Allow public read link_images" ON link_images;
DROP POLICY IF EXISTS "allow_public_read_link_images" ON link_images;
DROP POLICY IF EXISTS "Link images viewable for active or owned links" ON link_images;
CREATE POLICY "Link images viewable for active or owned links"
  ON link_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM links l
      WHERE l.id = link_images.link_id
        AND (l.is_active = true OR l.profile_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Allow owners to insert link_images" ON link_images;
DROP POLICY IF EXISTS "allow_owners_to_insert_link_images" ON link_images;
DROP POLICY IF EXISTS "Allow owners to update link_images" ON link_images;
DROP POLICY IF EXISTS "allow_owners_to_update_link_images" ON link_images;
DROP POLICY IF EXISTS "Allow owners to delete link_images" ON link_images;
DROP POLICY IF EXISTS "allow_owners_to_delete_link_images" ON link_images;
DROP POLICY IF EXISTS "Users can manage own link images" ON link_images;
CREATE POLICY "Users can manage own link images"
  ON link_images FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM links l
      WHERE l.id = link_images.link_id
        AND l.profile_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM links l
      WHERE l.id = link_images.link_id
        AND l.profile_id = auth.uid()
    )
  );

-- Analytics policies (restrict SELECT to owner/admin; INSERT requires valid profile_id)
DROP POLICY IF EXISTS "Allow public to insert analytics" ON analytics;
CREATE POLICY "Allow public to insert analytics"
  ON analytics FOR INSERT
  WITH CHECK (profile_id IS NOT NULL);

DROP POLICY IF EXISTS "Allow user to view own analytics" ON analytics;
DROP POLICY IF EXISTS "Users can view own analytics" ON analytics;
CREATE POLICY "Users can view own analytics"
  ON analytics FOR SELECT
  TO authenticated
  USING (auth.uid() = profile_id);

-- Themes policies (read-only public catalog)
DROP POLICY IF EXISTS "Allow public read themes" ON themes;
DROP POLICY IF EXISTS "allow_public_read_themes" ON themes;
DROP POLICY IF EXISTS "Themes are viewable by everyone" ON themes;
CREATE POLICY "Themes are viewable by everyone"
  ON themes FOR SELECT
  USING (true);
