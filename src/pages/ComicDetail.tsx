import { useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import StarRating from "@/components/StarRating";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useState } from "react";
import { motion } from "framer-motion";
import { FolderHeart, MessageCircle, Star } from "lucide-react";

export default function ComicDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState("");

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

  const { data: comments } = useQuery({
    queryKey: ["comments", id],
    queryFn: async () => {
      const { data } = await supabase.from("comments").select("*, profiles(username)").eq("comic_id", id!).order("created_at", { ascending: false });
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

  const myRating = ratings?.find((r) => r.user_id === user?.id)?.rating || 0;
  const avgRating = ratings && ratings.length > 0 ? ratings.reduce((s, r) => s + r.rating, 0) / ratings.length : 0;

  const rateMutation = useMutation({
    mutationFn: async (rating: number) => {
      if (!user) throw new Error("Login required");
      const { error } = await supabase.from("ratings").upsert(
        { user_id: user.id, comic_id: id!, rating },
        { onConflict: "user_id,comic_id" }
      );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ratings", id] });
      queryClient.invalidateQueries({ queryKey: ["comics"] });
      toast.success("Rating saved!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const commentMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Login required");
      if (!commentText.trim()) throw new Error("Comment cannot be empty");
      const { error } = await supabase.from("comments").insert({ user_id: user.id, comic_id: id!, comment: commentText.trim() });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", id] });
      setCommentText("");
      toast.success("Comment added!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const collectionMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Login required");
      if (isInCollection) {
        const { error } = await supabase.from("collections").delete().eq("user_id", user.id).eq("comic_id", id!);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("collections").insert({ user_id: user.id, comic_id: id! });
        if (error) throw error;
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
    <div className="container py-10">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid md:grid-cols-[300px_1fr] gap-8">
        {/* Cover */}
        <div className="aspect-[2/3] rounded-lg overflow-hidden bg-muted border border-border">
          {comic.image_url ? (
            <img src={comic.image_url} alt={comic.title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center font-display text-5xl text-muted-foreground/30">
              {comic.title[0]}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <h1 className="font-display text-4xl md:text-5xl text-foreground tracking-wide">{comic.title}</h1>
          {comic.author && <p className="text-secondary text-sm mt-1">by {comic.author}</p>}
          {comic.genre && (
            <span className="inline-block mt-2 rounded-sm bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
              {comic.genre}
            </span>
          )}
          <p className="mt-4 text-foreground/80 leading-relaxed">{comic.description || "No description available."}</p>

          {/* Average rating */}
          <div className="mt-6 flex items-center gap-3">
            <Star className="h-5 w-5 fill-primary text-primary" />
            <span className="font-display text-2xl text-primary">{avgRating.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">({ratings?.length || 0} ratings)</span>
          </div>

          {/* User rating */}
          {user && (
            <div className="mt-4">
              <p className="text-sm text-muted-foreground mb-1">Your rating:</p>
              <StarRating value={myRating} onChange={(r) => rateMutation.mutate(r)} />
            </div>
          )}

          {/* Collection toggle */}
          {user && (
            <Button
              onClick={() => collectionMutation.mutate()}
              variant={isInCollection ? "default" : "outline"}
              className={`mt-4 gap-2 ${isInCollection ? "bg-primary text-primary-foreground" : "border-primary text-primary hover:bg-primary/10"}`}
            >
              <FolderHeart className="h-4 w-4" />
              {isInCollection ? "In Collection" : "Add to Collection"}
            </Button>
          )}

          {/* Comments */}
          <div className="mt-10">
            <div className="flex items-center gap-2 mb-4">
              <MessageCircle className="h-5 w-5 text-secondary" />
              <h2 className="font-display text-2xl text-foreground">Comments</h2>
            </div>

            {user && (
              <div className="mb-6 space-y-2">
                <Textarea
                  placeholder="Share your thoughts..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="bg-muted border-border text-foreground resize-none"
                  rows={3}
                />
                <Button
                  onClick={() => commentMutation.mutate()}
                  disabled={commentMutation.isPending || !commentText.trim()}
                  className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
                >
                  Post Comment
                </Button>
              </div>
            )}

            <div className="space-y-4">
              {comments?.map((c: any) => (
                <div key={c.id} className="rounded-md border border-border bg-muted/50 p-4">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-semibold text-secondary">{c.profiles?.username || "User"}</span>
                    <span className="text-xs text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-foreground/80">{c.comment}</p>
                </div>
              ))}
              {comments?.length === 0 && (
                <p className="text-muted-foreground text-sm">No comments yet. Be the first!</p>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
