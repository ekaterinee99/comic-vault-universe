import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MessageCircle } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  comicId: string;
}

export default function ComicComments({ comicId }: Props) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState("");

  const { data: comments } = useQuery({
    queryKey: ["comments", comicId],
    queryFn: async () => {
      const { data: commentsData } = await supabase
        .from("comments")
        .select("*")
        .eq("comic_id", comicId)
        .order("created_at", { ascending: false });
      if (!commentsData || commentsData.length === 0) return [];
      
      const userIds = [...new Set(commentsData.map((c) => c.user_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, username")
        .in("user_id", userIds);
      
      const profileMap: Record<string, string> = {};
      profiles?.forEach((p) => { profileMap[p.user_id] = p.username; });
      
      return commentsData.map((c) => ({
        ...c,
        username: profileMap[c.user_id] || "User",
      }));
    },
  });

  const commentMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Login required");
      if (!commentText.trim()) throw new Error("Comment cannot be empty");
      const { error } = await supabase.from("comments").insert({
        user_id: user.id,
        comic_id: comicId,
        comment: commentText.trim(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", comicId] });
      setCommentText("");
      toast.success("Comment added!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="mt-10">
      <div className="flex items-center gap-2 mb-4">
        <MessageCircle className="h-5 w-5 text-secondary" />
        <h2 className="font-display text-2xl text-foreground">Comments</h2>
        <span className="text-sm text-muted-foreground">({comments?.length || 0})</span>
      </div>

      {user && (
        <div className="mb-6 space-y-2 glass rounded-lg p-4">
          <Textarea
            placeholder="Share your thoughts..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            className="bg-muted/50 border-border text-foreground resize-none"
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

      <div className="space-y-3">
        {comments?.map((c: any, i: number) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-lg border border-border bg-muted/30 p-4"
          >
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm font-semibold text-secondary">{c.profiles?.username || "User"}</span>
              <span className="text-xs text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</span>
            </div>
            <p className="text-sm text-foreground/80">{c.comment}</p>
          </motion.div>
        ))}
        {comments?.length === 0 && (
          <p className="text-muted-foreground text-sm">No comments yet. Be the first!</p>
        )}
      </div>
    </div>
  );
}
