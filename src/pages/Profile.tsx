import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useComics } from "@/hooks/useComics";
import { useFavorites } from "@/hooks/useFavorites";
import { Navigate, Link } from "react-router-dom";
import { User, Star, MessageCircle, FolderHeart, Zap, Heart, Award, Flame } from "lucide-react";
import { motion } from "framer-motion";
import ComicCard from "@/components/ComicCard";

function getBadges(ratingsCount: number, commentsCount: number, collectionsCount: number, favoritesCount: number) {
  const badges: { label: string; icon: typeof Star; color: string }[] = [];
  if (ratingsCount >= 1) badges.push({ label: "Critic", icon: Star, color: "text-primary" });
  if (ratingsCount >= 10) badges.push({ label: "Super Critic", icon: Award, color: "text-primary" });
  if (commentsCount >= 1) badges.push({ label: "Commenter", icon: MessageCircle, color: "text-secondary" });
  if (commentsCount >= 10) badges.push({ label: "Chatterbox", icon: MessageCircle, color: "text-secondary" });
  if (collectionsCount >= 3) badges.push({ label: "Collector", icon: FolderHeart, color: "text-comic-green" });
  if (collectionsCount >= 10) badges.push({ label: "Hoarder", icon: FolderHeart, color: "text-comic-green" });
  if (favoritesCount >= 5) badges.push({ label: "Fan", icon: Heart, color: "text-accent" });
  if (favoritesCount >= 15) badges.push({ label: "Superfan", icon: Flame, color: "text-accent" });
  return badges;
}

export default function Profile() {
  const { user, loading } = useAuth();
  const { data: allComics } = useComics();
  const { data: favorites } = useFavorites();

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("user_id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });

  const { data: myRatings } = useQuery({
    queryKey: ["my-ratings", user?.id],
    queryFn: async () => {
      const { data: ratingsData } = await supabase.from("ratings").select("*").eq("user_id", user!.id);
      if (!ratingsData || ratingsData.length === 0) return [];
      const comicIds = [...new Set(ratingsData.map((r) => r.comic_id))];
      const { data: comics } = await supabase.from("comics").select("id, title, category").in("id", comicIds);
      const comicMap: Record<string, { title: string; category: string | null }> = {};
      comics?.forEach((c) => { comicMap[c.id] = { title: c.title, category: c.category }; });
      return ratingsData.map((r) => ({ ...r, comic_title: comicMap[r.comic_id]?.title || "Comic", comic_category: comicMap[r.comic_id]?.category || null }));
    },
    enabled: !!user,
  });

  const { data: myComments } = useQuery({
    queryKey: ["my-comments", user?.id],
    queryFn: async () => {
      const { data: commentsData } = await supabase.from("comments").select("*").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(10);
      if (!commentsData || commentsData.length === 0) return [];
      const comicIds = [...new Set(commentsData.map((c) => c.comic_id))];
      const { data: comics } = await supabase.from("comics").select("id, title").in("id", comicIds);
      const comicMap: Record<string, string> = {};
      comics?.forEach((c) => { comicMap[c.id] = c.title; });
      return commentsData.map((c) => ({ ...c, comic_title: comicMap[c.comic_id] || "Comic" }));
    },
    enabled: !!user,
  });

  const { data: collectionCount } = useQuery({
    queryKey: ["collection-count", user?.id],
    queryFn: async () => {
      const { count } = await supabase.from("collections").select("*", { count: "exact", head: true }).eq("user_id", user!.id);
      return count || 0;
    },
    enabled: !!user,
  });

  if (!loading && !user) return <Navigate to="/auth" />;

  const badges = getBadges(myRatings?.length || 0, myComments?.length || 0, collectionCount || 0, favorites?.length || 0);

  // Recommendations
  const ratedCategories = myRatings?.filter((r: any) => r.rating >= 4).map((r: any) => r.comics?.category).filter(Boolean) || [];
  const uniqueCategories = [...new Set(ratedCategories)] as string[];
  const ratedComicIds = new Set(myRatings?.map((r: any) => r.comic_id) || []);
  const recommended = allComics
    ?.filter((c) => !ratedComicIds.has(c.id))
    .filter((c) => uniqueCategories.length === 0 || uniqueCategories.includes(c.category || ''))
    .sort((a, b) => b.averageRating - a.averageRating)
    .slice(0, 6) || [];

  return (
    <div className="min-h-screen">
      {/* Profile Header */}
      <div className="gradient-hero py-16">
        <div className="container max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-5">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/20 border-2 border-primary text-primary font-display text-3xl neon-glow-primary">
              {profile?.username?.[0]?.toUpperCase() || <User />}
            </div>
            <div>
              <h1 className="font-display text-4xl text-foreground tracking-wide text-glow">{profile?.username || "User"}</h1>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </motion.div>

          {/* Badges */}
          {badges.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-6 flex flex-wrap gap-2">
              {badges.map((b) => (
                <div key={b.label} className="glass rounded-full px-3 py-1 flex items-center gap-1.5 text-xs font-semibold">
                  <b.icon className={`h-3.5 w-3.5 ${b.color}`} />
                  <span className={b.color}>{b.label}</span>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      <div className="container max-w-4xl py-10">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-10">
          {[
            { icon: Star, label: "Ratings", value: myRatings?.length || 0, color: "text-primary" },
            { icon: MessageCircle, label: "Comments", value: myComments?.length || 0, color: "text-secondary" },
            { icon: FolderHeart, label: "Collection", value: collectionCount || 0, color: "text-comic-green" },
            { icon: Heart, label: "Favorites", value: favorites?.length || 0, color: "text-accent" },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-xl p-4 text-center"
            >
              <s.icon className={`h-5 w-5 mx-auto mb-1 ${s.color}`} />
              <p className="font-display text-2xl text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Ratings */}
        {myRatings && myRatings.length > 0 && (
          <div className="mb-8">
            <h2 className="font-display text-2xl text-foreground mb-4">My Ratings</h2>
            <div className="space-y-2">
              {myRatings.map((r: any) => (
                <div key={r.id} className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-4 py-2.5 hover:bg-muted/50 transition-colors">
                  <Link to={`/comic/${r.comic_id}`} className="text-sm text-foreground hover:text-primary transition-colors">
                    {r.comics?.title || "Comic"}
                  </Link>
                  <div className="flex items-center gap-1 text-primary">
                    <Star className="h-3.5 w-3.5 fill-primary" />
                    <span className="text-sm font-semibold">{r.rating}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Comments */}
        {myComments && myComments.length > 0 && (
          <div className="mb-8">
            <h2 className="font-display text-2xl text-foreground mb-4">Recent Comments</h2>
            <div className="space-y-3">
              {myComments.map((c: any) => (
                <div key={c.id} className="rounded-lg border border-border bg-muted/30 p-4 hover:bg-muted/50 transition-colors">
                  <Link to={`/comic/${c.comic_id}`} className="text-xs text-secondary hover:underline">
                    {c.comics?.title || "Comic"}
                  </Link>
                  <p className="text-sm text-foreground/80 mt-1">{c.comment}</p>
                  <span className="text-xs text-muted-foreground mt-1 block">{new Date(c.created_at).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {recommended.length > 0 && (
          <div className="mt-10">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="h-5 w-5 text-secondary" />
              <h2 className="font-display text-2xl text-foreground text-glow-cyan">Recommended for You</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {recommended.map((c) => (
                <ComicCard key={c.id} {...c} />
              ))}
            </div>
          </div>
        )}

        {/* Collection link */}
        <div className="mt-8">
          <Link to="/collections" className="text-primary hover:underline font-medium text-sm">
            View My Collection →
          </Link>
        </div>
      </div>
    </div>
  );
}
