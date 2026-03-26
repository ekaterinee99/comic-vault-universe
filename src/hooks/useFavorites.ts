import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

export function useFavorites() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["favorites", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase.from("favorites").select("comic_id").eq("user_id", user.id);
      return (data || []).map((f) => f.comic_id);
    },
    enabled: !!user,
  });
}

export function useFavorite(comicId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: favorites } = useFavorites();
  const isFavorite = favorites?.includes(comicId) || false;

  const mutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Login required");
      if (isFavorite) {
        await supabase.from("favorites").delete().eq("user_id", user.id).eq("comic_id", comicId);
      } else {
        await supabase.from("favorites").insert({ user_id: user.id, comic_id: comicId });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      toast.success(isFavorite ? "Removed from favorites" : "Added to favorites ❤️");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return { isFavorite, toggle: () => mutation.mutate() };
}
