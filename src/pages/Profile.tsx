import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useComics } from "@/hooks/useComics";
import { Navigate, Link } from "react-router-dom";
import { User, Star, MessageCircle, FolderHeart, Zap } from "lucide-react";
import { motion } from "framer-motion";
import ComicCard from "@/components/ComicCard";

export default function Profile() {
  const { user, loading } = useAuth();
  const { data: allComics } = useComics();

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
      const { data } = await supabase.from("ratings").select("*, comics(title, category)").eq("user_id", user!.id);
      return data || [];
    },
    enabled: !!user,
  });

  const { data: myComments } = useQuery({
    queryKey: ["my-comments", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("comments").select("*, comics(title)").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(10);
      return data || [];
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

  return (
    <div className="container py-10 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground font-display text-2xl">
            {profile?.username?.[0]?.toUpperCase() || <User />}
          </div>
          <div>
            <h1 className="font-display text-3xl text-foreground tracking-wide">{profile?.username || "User"}</h1>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { icon: Star, label: "Ratings", value: myRatings?.length || 0 },
            { icon: MessageCircle, label: "Comments", value: myComments?.length || 0 },
            { icon: FolderHeart, label: "Collection", value: collectionCount || 0 },
          ].map((s) => (
            <div key={s.label} className="rounded-lg border border-border bg-card p-4 text-center">
              <s.icon className="h-5 w-5 mx-auto mb-1 text-primary" />
              <p className="font-display text-2xl text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Ratings */}
        {myRatings && myRatings.length > 0 && (
          <div className="mb-8">
            <h2 className="font-display text-2xl text-foreground mb-4">My Ratings</h2>
            <div className="space-y-2">
              {myRatings.map((r: any) => (
                <div key={r.id} className="flex items-center justify-between rounded-md border border-border bg-muted/50 px-4 py-2">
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
          <div>
            <h2 className="font-display text-2xl text-foreground mb-4">Recent Comments</h2>
            <div className="space-y-3">
              {myComments.map((c: any) => (
                <div key={c.id} className="rounded-md border border-border bg-muted/50 p-4">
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

        {/* Personalized Recommendations */}
        {(() => {
          const ratedCategories = myRatings
            ?.filter((r: any) => r.rating >= 4)
            .map((r: any) => r.comics?.category)
            .filter(Boolean) || [];
          const uniqueCategories = [...new Set(ratedCategories)] as string[];
          const ratedComicIds = new Set(myRatings?.map((r: any) => r.comic_id) || []);
          const recommended = allComics
            ?.filter((c) => !ratedComicIds.has(c.id))
            .filter((c) => uniqueCategories.length === 0 || uniqueCategories.includes(c.category || ''))
            .sort((a, b) => b.averageRating - a.averageRating)
            .slice(0, 6) || [];
          if (recommended.length === 0) return null;
          return (
            <div className="mt-10">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="h-5 w-5 text-secondary" />
                <h2 className="font-display text-2xl text-foreground">Recommended for You</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {recommended.map((c) => (
                  <ComicCard key={c.id} {...c} />
                ))}
              </div>
            </div>
          );
        })()}

        {/* Collection link */}
        <div className="mt-8">
          <Link to="/collections" className="text-primary hover:underline font-medium text-sm">
            View My Collection →
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
