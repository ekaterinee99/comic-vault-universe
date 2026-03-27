import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Flame, Star, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useComics, ComicWithRating } from "@/hooks/useComics";
import { useMemo } from "react";

function getDailyComic(comics: ComicWithRating[]): ComicWithRating {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
  );
  // Pick from top-rated comics using day-of-year as seed
  const sorted = [...comics].sort((a, b) => b.averageRating - a.averageRating);
  const pool = sorted.slice(0, Math.max(10, Math.floor(sorted.length / 2)));
  return pool[dayOfYear % pool.length];
}

export default function DailyComicPick() {
  const { data: comics, isLoading } = useComics();

  const daily = useMemo(() => {
    if (!comics || comics.length === 0) return null;
    return getDailyComic(comics);
  }, [comics]);

  if (isLoading || !daily) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="container py-16"
    >
      <div className="flex items-center gap-3 mb-8">
        <Flame className="h-6 w-6 text-accent" />
        <h2 className="font-display text-3xl text-foreground tracking-wide">
          Daily Comic Pick
        </h2>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="flex flex-col md:flex-row">
          {/* Cover */}
          <div className="md:w-64 shrink-0">
            <div className="aspect-[2/3] md:aspect-auto md:h-full overflow-hidden">
              {daily.image_url ? (
                <img
                  src={daily.image_url}
                  alt={daily.title}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    const t = e.currentTarget;
                    t.onerror = null;
                    t.src = "/placeholder.svg";
                    t.className = "h-full w-full object-contain p-8 opacity-30";
                  }}
                />
              ) : (
                <div className="h-full flex items-center justify-center bg-muted font-display text-6xl text-muted-foreground/20">
                  {daily.title[0]}
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 p-6 md:p-8 flex flex-col justify-center gap-4">
            <div className="flex items-center gap-2">
              <span className="rounded-sm bg-accent/20 px-2.5 py-0.5 text-xs font-bold text-accent uppercase tracking-wider">
                Today's Pick
              </span>
              {daily.category && daily.category !== "other" && (
                <span className="rounded-sm bg-primary/20 px-2.5 py-0.5 text-xs font-bold text-primary uppercase tracking-wider">
                  {daily.category}
                </span>
              )}
            </div>

            <h3 className="font-display text-3xl md:text-4xl text-foreground tracking-wide">
              {daily.title}
            </h3>

            {daily.description && (
              <p className="text-muted-foreground leading-relaxed line-clamp-3">
                {daily.description}
              </p>
            )}

            <div className="flex items-center gap-4">
              {daily.averageRating > 0 && (
                <div className="flex items-center gap-1.5">
                  <Star className="h-5 w-5 fill-primary text-primary" />
                  <span className="font-semibold text-primary text-lg">
                    {daily.averageRating.toFixed(1)}
                  </span>
                </div>
              )}
              <Link to={`/comic/${daily.id}`}>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 neon-glow-primary hover:scale-105 transition-transform">
                  View Details <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
