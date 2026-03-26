import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import ComicCard from "@/components/ComicCard";
import { Navigate } from "react-router-dom";
import { FolderHeart } from "lucide-react";
import { motion } from "framer-motion";

export default function Collections() {
  const { user, loading } = useAuth();

  const { data: collectionComics, isLoading } = useQuery({
    queryKey: ["collections", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("collections")
        .select("comic_id, comics(*)")
        .eq("user_id", user!.id);
      if (error) throw error;
      return data?.map((c: any) => c.comics).filter(Boolean) || [];
    },
    enabled: !!user,
  });

  if (!loading && !user) return <Navigate to="/auth" />;

  return (
    <div className="min-h-screen">
      <div className="container py-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-8">
            <FolderHeart className="h-7 w-7 text-primary" />
            <h1 className="font-display text-4xl text-foreground tracking-wide text-glow">My Collection</h1>
          </div>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] rounded-lg bg-muted animate-pulse" />
            ))}
          </div>
        ) : collectionComics && collectionComics.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {collectionComics.map((c: any) => (
              <ComicCard key={c.id} {...c} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <FolderHeart className="h-16 w-16 mx-auto text-muted-foreground/20 mb-4" />
            <p className="text-muted-foreground text-lg">Your collection is empty.</p>
            <p className="text-muted-foreground text-sm mt-1">Start adding comics to build your collection!</p>
          </div>
        )}
      </div>
    </div>
  );
}
