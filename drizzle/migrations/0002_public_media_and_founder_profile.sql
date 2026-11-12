DROP POLICY "Public can view available catalog products" ON public.catalog_products;
CREATE POLICY "Public can view storefront product content" ON public.catalog_products
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Public can view published founder media" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (
    bucket_id = 'founder-content'
    AND (
      EXISTS (
        SELECT 1 FROM public.catalog_products AS product
        WHERE product.is_archived = false
          AND COALESCE((product.data->>'available')::boolean, true)
          AND product.data->'images' @> to_jsonb(storage.objects.name)
      )
      OR EXISTS (
        SELECT 1 FROM public.product_categories AS category
        WHERE category.is_visible
          AND category.data->>'imagePath' = storage.objects.name
      )
      OR EXISTS (
        SELECT 1 FROM public.hero_videos AS video
        WHERE video.is_enabled AND video.show_in_hero
          AND video.storage_path = storage.objects.name
      )
      OR EXISTS (
        SELECT 1 FROM public.seasonal_campaigns AS campaign
        WHERE campaign.is_active AND campaign.feature_home
          AND (campaign.starts_at IS NULL OR campaign.starts_at <= now())
          AND (campaign.ends_at IS NULL OR campaign.ends_at >= now())
          AND campaign.data->>'imagePath' = storage.objects.name
      )
    )
  );

CREATE OR REPLACE FUNCTION public.create_founder_profile_on_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF lower(NEW.email) = 'youstinagirgis17@gmail.com' THEN
    INSERT INTO public.founder_profiles(user_id, display_name)
    VALUES (NEW.id, 'Yostina')
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END
$$;
CREATE TRIGGER on_founder_user_created_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.create_founder_profile_on_signup();