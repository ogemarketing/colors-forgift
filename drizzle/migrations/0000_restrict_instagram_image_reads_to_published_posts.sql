DROP POLICY "Anyone can read instagram images" ON storage.objects;
CREATE POLICY "Anyone can read published instagram images" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (
    bucket_id = 'instagram-posts'
    AND EXISTS (
      SELECT 1
      FROM public.instagram_posts
      WHERE instagram_posts.image_path = storage.objects.name
        AND instagram_posts.status = 'published'::public.insta_status
    )
  );