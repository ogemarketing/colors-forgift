DROP POLICY IF EXISTS "Public can view published founder media" ON storage.objects;
CREATE POLICY "Public can view published founder media" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (
    bucket_id = 'founder-content'
    AND owner_id IS NOT NULL
    AND public.is_founder(owner_id::uuid)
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

DROP POLICY IF EXISTS "Anyone can read published instagram images" ON storage.objects;
CREATE POLICY "Anyone can read published instagram images" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (
    bucket_id = 'instagram-posts'
    AND owner_id IS NOT NULL
    AND public.is_founder(owner_id::uuid)
    AND EXISTS (
      SELECT 1 FROM public.instagram_posts AS post
      WHERE post.image_path = storage.objects.name
        AND post.status = 'published'::public.insta_status
    )
  );