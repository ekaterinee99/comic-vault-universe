import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { motion } from "framer-motion";
import { Star, FolderHeart, MessageCircle, Heart } from "lucide-react";
import ComicRating from "@/components/comic-detail/ComicRating";
import ComicComments from "@/components/comic-detail/ComicComments";
import { useFavorite } from "@/hooks/useFavorites";
import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function ComicDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: comic } = useQuery({
    queryKey: ["comic", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("comics").select("*").eq("id", id!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: ratings } = useQuery({
    queryKey: ["ratings", id],
    queryFn: async () => {
      const { data } = await supabase.from("ratings").select("*").eq("comic_id", id!);
      return data || [];
    },
    enabled: !!id,
  });

  const { data: isInCollection } = useQuery({
    queryKey: ["collection-check", id, user?.id],
    queryFn: async () => {
      if (!user) return false;
      const { data } = await supabase.from("collections").select("id").eq("user_id", user.id).eq("comic_id", id!).maybeSingle();
      return !!data;
    },
    enabled: !!id && !!user,
  });

  const { isFavorite, toggle: toggleFavorite } = useFavorite(id || "");

  const avgRating = ratings && ratings.length > 0 ? ratings.reduce((s, r) => s + r.rating, 0) / ratings.length : 0;
  const myRating = ratings?.find((r) => r.user_id === user?.id)?.rating || 0;

  const collectionMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Login required");
      if (isInCollection) {
        await supabase.from("collections").delete().eq("user_id", user.id).eq("comic_id", id!);
      } else {
        await supabase.from("collections").insert({ user_id: user.id, comic_id: id! });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collection-check", id, user?.id] });
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      toast.success(isInCollection ? "Removed from collection" : "Added to collection!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!comic) return <div className="container py-20 text-center text-muted-foreground">Loading...</div>;

  return (
    <div className="min-h-screen">
      {/* Hero banner */}
      <div className="relative h-64 md:h-80 overflow-hidden">
        {comic.image_url && (
          <img src={comic.image_url} alt="" className="h-full w-full object-cover opacity-20 blur-sm scale-110" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </div>

      <div className="container -mt-40 relative z-10 pb-16">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid md:grid-cols-[280px_1fr] gap-8">
          {/* Cover */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="aspect-[2/3] rounded-xl overflow-hidden border-2 border-border neon-glow-primary"
          >
            {comic.image_url ? (
              <img src={comic.image_url} alt={comic.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center bg-muted font-display text-6xl text-muted-foreground/20">
                {comic.title[0]}
              </div>
            )}
          </motion.div>

          {/* Info */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="flex flex-wrap gap-2 mb-3">
              {comic.category && comic.category !== 'other' && (
                <span className="rounded-sm bg-primary/20 border border-primary/30 px-3 py-0.5 text-xs font-bold text-primary uppercase tracking-wider">
                  {comic.category}
                </span>
              )}
              {comic.genre && (
                <span className="rounded-sm bg-secondary/20 border border-secondary/30 px-3 py-0.5 text-xs font-semibold text-secondary">
                  {comic.genre}
                </span>
              )}
            </div>

            <h1 className="font-display text-4xl md:text-5xl text-foreground tracking-wide text-glow">{comic.title}</h1>
            {comic.author && <p className="text-secondary text-sm mt-2">by {comic.author}</p>}
            <p className="mt-4 text-foreground/80 leading-relaxed max-w-2xl">{comic.description || "No description available."}</p>

            {/* Stats row */}
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 fill-primary text-primary" />
                <span className="font-display text-2xl text-primary">{avgRating.toFixed(1)}</span>
                <span className="text-sm text-muted-foreground">({ratings?.length || 0})</span>
              </div>

              {user && (
                <>
                  <Button
                    onClick={() => toggleFavorite()}
                    variant="ghost"
                    size="sm"
                    className={`gap-2 ${isFavorite ? "text-accent" : "text-muted-foreground hover:text-accent"}`}
                  >
                    <Heart className={`h-4 w-4 ${isFavorite ? "fill-accent" : ""}`} />
                    {isFavorite ? "Favorited" : "Favorite"}
                  </Button>

                  <Button
                    onClick={() => collectionMutation.mutate()}
                    variant="ghost"
                    size="sm"
                    className={`gap-2 ${isInCollection ? "text-primary" : "text-muted-foreground hover:text-primary"}`}
                  >
                    <FolderHeart className={`h-4 w-4 ${isInCollection ? "fill-primary" : ""}`} />
                    {isInCollection ? "In Collection" : "Add to Collection"}
                  </Button>
                </>
              )}
            </div>

            {/* User rating */}
            <ComicRating comicId={id!} myRating={myRating} />

            {/* Comments */}
            <ComicComments comicId={id!} />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
