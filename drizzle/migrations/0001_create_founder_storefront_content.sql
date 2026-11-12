CREATE OR REPLACE FUNCTION public.is_founder(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM auth.users AS users
    JOIN public.user_roles AS roles ON roles.user_id = users.id
    WHERE users.id = _user_id
      AND lower(users.email) = 'youstinagirgis17@gmail.com'
      AND roles.role = 'admin'::public.app_role
  )
$$;
GRANT EXECUTE ON FUNCTION public.is_founder(uuid) TO authenticated;

CREATE TABLE public.catalog_products (
  product_id text PRIMARY KEY,
  data jsonb NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_archived boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.catalog_products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.catalog_products TO authenticated;
GRANT ALL ON public.catalog_products TO service_role;
ALTER TABLE public.catalog_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view available catalog products" ON public.catalog_products
  FOR SELECT TO anon, authenticated
  USING (NOT is_archived AND COALESCE((data->>'available')::boolean, true));
CREATE POLICY "Founder can manage all catalog products" ON public.catalog_products
  FOR ALL TO authenticated
  USING (public.is_founder(auth.uid()))
  WITH CHECK (public.is_founder(auth.uid()));

CREATE TABLE public.product_categories (
  category_key text PRIMARY KEY,
  data jsonb NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.product_categories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_categories TO authenticated;
GRANT ALL ON public.product_categories TO service_role;
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view visible product categories" ON public.product_categories
  FOR SELECT TO anon, authenticated USING (is_visible);
CREATE POLICY "Founder can manage all product categories" ON public.product_categories
  FOR ALL TO authenticated
  USING (public.is_founder(auth.uid()))
  WITH CHECK (public.is_founder(auth.uid()));

CREATE TABLE public.hero_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  storage_path text NOT NULL,
  data jsonb NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_enabled boolean NOT NULL DEFAULT true,
  show_in_hero boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.hero_videos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.hero_videos TO authenticated;
GRANT ALL ON public.hero_videos TO service_role;
ALTER TABLE public.hero_videos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view enabled hero videos" ON public.hero_videos
  FOR SELECT TO anon, authenticated USING (is_enabled AND show_in_hero);
CREATE POLICY "Founder can manage all hero videos" ON public.hero_videos
  FOR ALL TO authenticated
  USING (public.is_founder(auth.uid()))
  WITH CHECK (public.is_founder(auth.uid()));

CREATE TABLE public.seasonal_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  data jsonb NOT NULL,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean NOT NULL DEFAULT false,
  feature_home boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.seasonal_campaigns TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.seasonal_campaigns TO authenticated;
GRANT ALL ON public.seasonal_campaigns TO service_role;
ALTER TABLE public.seasonal_campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view current campaigns" ON public.seasonal_campaigns
  FOR SELECT TO anon, authenticated
  USING (is_active AND (starts_at IS NULL OR starts_at <= now()) AND (ends_at IS NULL OR ends_at >= now()));
CREATE POLICY "Founder can manage all seasonal campaigns" ON public.seasonal_campaigns
  FOR ALL TO authenticated
  USING (public.is_founder(auth.uid()))
  WITH CHECK (public.is_founder(auth.uid()));

CREATE TABLE public.website_settings (
  setting_key text PRIMARY KEY,
  data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.website_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.website_settings TO authenticated;
GRANT ALL ON public.website_settings TO service_role;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view storefront settings" ON public.website_settings
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Founder can manage storefront settings" ON public.website_settings
  FOR ALL TO authenticated
  USING (public.is_founder(auth.uid()))
  WITH CHECK (public.is_founder(auth.uid()));

CREATE TABLE public.founder_profiles (
  user_id uuid PRIMARY KEY,
  display_name text NOT NULL DEFAULT 'Yostina',
  avatar_path text,
  preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.founder_profiles TO authenticated;
GRANT ALL ON public.founder_profiles TO service_role;
ALTER TABLE public.founder_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Founder can manage founder profile" ON public.founder_profiles
  FOR ALL TO authenticated
  USING (public.is_founder(auth.uid()) AND user_id = auth.uid())
  WITH CHECK (public.is_founder(auth.uid()) AND user_id = auth.uid());

CREATE POLICY "Founder can access founder content files" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'founder-content' AND public.is_founder(auth.uid()))
  WITH CHECK (bucket_id = 'founder-content' AND public.is_founder(auth.uid()));