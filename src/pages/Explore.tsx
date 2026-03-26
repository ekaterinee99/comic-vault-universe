import { useState } from "react";
import { useComics } from "@/hooks/useComics";
import ComicCard from "@/components/ComicCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { motion } from "framer-motion";

const CATEGORIES = [
  { value: "all", label: "All" },
  { value: "marvel", label: "Marvel" },
  { value: "manga", label: "Manga" },
  { value: "other", label: "Other" },
];

export default function Explore() {
  const { data: comics, isLoading } = useComics();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const filtered = comics?.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.genre?.toLowerCase().includes(search.toLowerCase()) ||
      c.author?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "all" || c.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="container py-10">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-4xl text-foreground tracking-wide mb-6">Explore Comics</h1>
        <div className="flex flex-wrap items-center gap-4 mb-8">
          <div className="relative max-w-md flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by title, genre, or author..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-muted border-border text-foreground"
            />
          </div>
          <div className="flex gap-2">
            {CATEGORIES.map((cat) => (
              <Button
                key={cat.value}
                size="sm"
                variant={category === cat.value ? "default" : "outline"}
                onClick={() => setCategory(cat.value)}
                className={category === cat.value ? "bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground"}
              >
                {cat.label}
              </Button>
            ))}
          </div>
        </div>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : filtered && filtered.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {filtered.map((c) => (
            <ComicCard key={c.id} {...c} />
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-center py-20">No comics found.</p>
      )}
    </div>
  );
}
