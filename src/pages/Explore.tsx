import { useState } from "react";
import { useComics } from "@/hooks/useComics";
import ComicCard from "@/components/ComicCard";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { motion } from "framer-motion";

export default function Explore() {
  const { data: comics, isLoading } = useComics();
  const [search, setSearch] = useState("");

  const filtered = comics?.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.genre?.toLowerCase().includes(search.toLowerCase()) ||
      c.author?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container py-10">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-4xl text-foreground tracking-wide mb-6">Explore Comics</h1>
        <div className="relative max-w-md mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by title, genre, or author..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-muted border-border text-foreground"
          />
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
