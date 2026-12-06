DROP POLICY IF EXISTS "Public can view storefront product content" ON public.catalog_products;
CREATE POLICY "Public can view storefront product content"
ON public.catalog_products
FOR SELECT
TO anon, authenticated
USING (is_archived = false);