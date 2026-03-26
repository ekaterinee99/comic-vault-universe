import { useAuth } from "@/lib/auth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import StarRating from "@/components/StarRating";

interface Props {
  comicId: string;
  myRating: number;
}

export default function ComicRating({ comicId, myRating }: Props) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const rateMutation = useMutation({
    mutationFn: async (rating: number) => {
      if (!user) throw new Error("Login required");
      const { error } = await supabase.from("ratings").upsert(
        { user_id: user.id, comic_id: comicId, rating },
        { onConflict: "user_id,comic_id" }
      );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ratings", comicId] });
      queryClient.invalidateQueries({ queryKey: ["comics"] });
      toast.success("Rating saved!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!user) return null;

  return (
    <div className="mt-6 glass rounded-lg p-4 inline-block">
      <p className="text-sm text-muted-foreground mb-2">Your rating:</p>
      <StarRating value={myRating} onChange={(r) => rateMutation.mutate(r)} />
    </div>
  );
}
