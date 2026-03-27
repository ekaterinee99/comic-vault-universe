import { useState, useMemo } from "react";
import { useComics, useTopComics } from "@/hooks/useComics";
import ComicCard from "@/components/ComicCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, TrendingUp, Star, Flame } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORIES = [
  { value: "all", label: "All" },
  { value: "marvel", label: "Marvel" },
  { value: "dc", label: "DC Comics" },
  { value: "manga", label: "Manga" },
  { value: "other", label: "Other" },
];

const SORT_OPTIONS = [
  { value: "title", label: "A-Z" },
  { value: "rating", label: "Top Rated" },
  { value: "newest", label: "Newest" },
];

export default function Explore() {
  const { data: comics, isLoading } = useComics();
  const { data: trending } = useTopComics(6);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("rating");

  const filtered = useMemo(() => {
    let result = comics?.filter((c) => {
      const matchesSearch =
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.genre?.toLowerCase().includes(search.toLowerCase()) ||
        c.author?.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === "all" || c.category === category;
      return matchesSearch && matchesCategory;
    }) || [];

    if (sort === "rating") result.sort((a, b) => b.averageRating - a.averageRating);
    else if (sort === "title") result.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === "newest") result.sort((a, b) => a.title.localeCompare(b.title)); // fallback

    return result;
  }, [comics, search, category, sort]);

  const showTrending = !search && category === "all";

  return (
    <div className="min-h-screen">
      <div className="container py-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-5xl text-foreground tracking-wide mb-2 text-glow">Explore Comics</h1>
          <p className="text-muted-foreground mb-8">Discover your next favorite read</p>

          {/* Search & Filters */}
          <div className="glass rounded-xl p-4 mb-8">
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by title, genre, or author..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 bg-muted/50 border-border text-foreground"
                />
              </div>
              <div className="flex gap-2">
                {CATEGORIES.map((cat) => (
                  <Button
                    key={cat.value}
                    size="sm"
                    variant={category === cat.value ? "default" : "outline"}
                    onClick={() => setCategory(cat.value)}
                    className={`transition-all duration-200 ${category === cat.value
                      ? "bg-primary text-primary-foreground neon-glow-primary"
                      : "border-border text-muted-foreground hover:text-foreground hover:border-primary/50"
                    }`}
                  >
                    {cat.label}
                  </Button>
                ))}
              </div>
              <div className="flex gap-1.5">
                {SORT_OPTIONS.map((s) => (
                  <Button
                    key={s.value}
                    size="sm"
                    variant="ghost"
                    onClick={() => setSort(s.value)}
                    className={`text-xs ${sort === s.value ? "text-secondary bg-secondary/10" : "text-muted-foreground"}`}
                  >
                    {s.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Trending Section */}
        {showTrending && trending && trending.length > 0 && (
          <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-12">
            <div className="flex items-center gap-2 mb-5">
              <Flame className="h-5 w-5 text-accent" />
              <h2 className="font-display text-2xl text-foreground tracking-wide">Trending Now</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {trending.map((c, i) => (
                <motion.div key={c.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                  <ComicCard {...c} />
                </motion.div>
              ))}
            </div>
            <div className="section-divider mt-10" />
          </motion.section>
        )}

        {/* All Comics */}
        <div className="flex items-center gap-2 mb-5">
          <Star className="h-5 w-5 text-primary" />
          <h2 className="font-display text-2xl text-foreground tracking-wide">
            {search ? "Search Results" : category !== "all" ? `${category.charAt(0).toUpperCase() + category.slice(1)} Comics` : "All Comics"}
          </h2>
          <span className="text-sm text-muted-foreground ml-2">({filtered.length})</span>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] rounded-lg bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {filtered.length > 0 ? (
              <motion.div
                key={`${category}-${sort}-${search}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-5"
              >
                {filtered.map((c) => (
                  <ComicCard key={c.id} {...c} />
                ))}
              </motion.div>
            ) : (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-muted-foreground text-center py-20">
                No comics found.
              </motion.p>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
