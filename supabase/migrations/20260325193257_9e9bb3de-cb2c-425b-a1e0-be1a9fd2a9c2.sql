
-- Add unique constraint so a user can only rate a comic once
ALTER TABLE public.ratings
  ADD CONSTRAINT ratings_user_comic_unique UNIQUE (user_id, comic_id);

-- Add unique constraint so a user can only collect a comic once
ALTER TABLE public.collections
  ADD CONSTRAINT collections_user_comic_unique UNIQUE (user_id, comic_id);
