import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ComicWithRating {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  genre: string | null;
  author: string | null;
  category: string | null;
  averageRating: number;
}

async function fetchComicsWithRatings(): Promise<ComicWithRating[]> {
  const { data: comics, error } = await supabase.from("comics").select("*");
  if (error) throw error;

  const { data: ratings } = await supabase.from("ratings").select("comic_id, rating");

  const ratingMap: Record<string, { sum: number; count: number }> = {};
  ratings?.forEach((r) => {
    if (!ratingMap[r.comic_id]) ratingMap[r.comic_id] = { sum: 0, count: 0 };
    ratingMap[r.comic_id].sum += r.rating;
    ratingMap[r.comic_id].count += 1;
  });

  return (comics || []).map((c) => ({
    ...c,
    averageRating: ratingMap[c.id] ? ratingMap[c.id].sum / ratingMap[c.id].count : 0,
  }));
}

export function useComics() {
  return useQuery({ queryKey: ["comics"], queryFn: fetchComicsWithRatings });
}

export function useTopComics(limit = 6) {
  const query = useComics();
  const sorted = [...(query.data || [])].sort((a, b) => b.averageRating - a.averageRating).slice(0, limit);
  return { ...query, data: sorted };
}
