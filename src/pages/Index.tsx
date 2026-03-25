import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import ComicCard from "@/components/ComicCard";
import { useComics, useTopComics } from "@/hooks/useComics";
import { Compass, Zap } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";

export default function Index() {
  const { data: comics, isLoading } = useComics();
  const { data: topComics } = useTopComics(6);

  const featured = comics?.slice(0, 4) || [];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBg} alt="" className="h-full w-full object-cover opacity-40" width={1920} height={1080} />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        </div>
        <div className="container relative z-10 flex flex-col items-center justify-center py-32 text-center md:py-44">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="font-display text-6xl tracking-wider text-primary md:text-8xl drop-shadow-lg"
          >
            ComicVerse
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-4 max-w-lg text-lg text-muted-foreground"
          >
            Discover, rate, and collect your favorite comics
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-8 flex gap-4"
          >
            <Link to="/explore">
              <Button size="lg" className="bg-primary text-primary-foreground font-semibold hover:bg-primary/90 gap-2">
                <Compass className="h-5 w-5" /> Explore Comics
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Featured */}
      {featured.length > 0 && (
        <section className="container py-16">
          <h2 className="font-display text-3xl text-foreground tracking-wide mb-8">Featured Comics</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {featured.map((c) => (
              <ComicCard key={c.id} {...c} />
            ))}
          </div>
        </section>
      )}

      {/* Recommended */}
      {topComics && topComics.length > 0 && (
        <section className="container py-16">
          <div className="flex items-center gap-2 mb-8">
            <Zap className="h-6 w-6 text-secondary" />
            <h2 className="font-display text-3xl text-foreground tracking-wide">Top Rated</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
            {topComics.map((c) => (
              <ComicCard key={c.id} {...c} />
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {!isLoading && (!comics || comics.length === 0) && (
        <section className="container py-20 text-center">
          <p className="text-muted-foreground text-lg">No comics yet. Add some to get started!</p>
          <Link to="/explore" className="mt-4 inline-block">
            <Button className="bg-primary text-primary-foreground">Go to Explore</Button>
          </Link>
        </section>
      )}
    </div>
  );
}
