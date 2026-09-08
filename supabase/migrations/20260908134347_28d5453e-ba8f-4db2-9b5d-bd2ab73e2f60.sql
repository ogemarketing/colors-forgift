CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, anon, service_role;

-- First account to sign up becomes the admin (bootstrap); later accounts get no role.
CREATE OR REPLACE FUNCTION public.handle_new_user_role()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin');
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created_role
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_role();

CREATE TYPE public.insta_category AS ENUM ('new_collection', 'new_products', 'markets_events', 'behind_the_scenes', 'reels');
CREATE TYPE public.insta_status AS ENUM ('draft', 'published');

CREATE TABLE public.instagram_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url text NOT NULL,
  image_path text,
  instagram_url text NOT NULL,
  caption text,
  posted_at date NOT NULL DEFAULT CURRENT_DATE,
  category public.insta_category NOT NULL DEFAULT 'new_products',
  status public.insta_status NOT NULL DEFAULT 'draft',
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.instagram_posts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.instagram_posts TO authenticated;
GRANT ALL ON public.instagram_posts TO service_role;
ALTER TABLE public.instagram_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published posts" ON public.instagram_posts
  FOR SELECT TO anon, authenticated USING (status = 'published');
CREATE POLICY "Admins can view all posts" ON public.instagram_posts
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert posts" ON public.instagram_posts
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update posts" ON public.instagram_posts
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete posts" ON public.instagram_posts
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;
CREATE TRIGGER update_instagram_posts_updated_at
  BEFORE UPDATE ON public.instagram_posts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX instagram_posts_published_idx ON public.instagram_posts (status, posted_at DESC, created_at DESC);

-- Storage policies for the private 'instagram-posts' bucket
CREATE POLICY "Anyone can read instagram images" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'instagram-posts');
CREATE POLICY "Admins can upload instagram images" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'instagram-posts' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update instagram images" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'instagram-posts' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete instagram images" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'instagram-posts' AND public.has_role(auth.uid(), 'admin'));