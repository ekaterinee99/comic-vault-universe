
ALTER TABLE public.ratings DROP CONSTRAINT IF EXISTS ratings_user_comic_unique;
ALTER TABLE public.collections DROP CONSTRAINT IF EXISTS collections_user_comic_unique;
