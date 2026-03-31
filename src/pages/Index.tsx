import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import ComicCard from "@/components/ComicCard";
import DailyComicPick from "@/components/DailyComicPick";
import { useComics, useTopComics } from "@/hooks/useComics";
import { Compass, Zap, TrendingUp, Sparkles } from "lucide-react";

export default function Index() {
  const { data: comics, isLoading } = useComics();
  const { data: topComics } = useTopComics(6);

  const featured = comics?.slice(0, 4) || [];
  const marvelComics = comics?.filter(c => c.category === 'marvel').slice(0, 6) || [];
  const dcComics = comics?.filter(c => c.category === 'dc').slice(0, 6) || [];
  const mangaComics = comics?.filter(c => c.category === 'manga').slice(0, 6) || [];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden min-h-[85vh] flex items-center">
        {/* Comic halftone background */}
        <div className="absolute inset-0 halftone-bg opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-accent/10 to-secondary/15" />
        {/* Bold color panels */}
        <div className="absolute -top-20 -left-20 w-[500px] h-[500px] rounded-full bg-primary/8 blur-[100px]" />
        <div className="absolute -bottom-32 -right-20 w-[600px] h-[600px] rounded-full bg-accent/10 blur-[120px]" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] rounded-full bg-secondary/8 blur-[80px] animate-pulse" style={{ animationDuration: '4s' }} />
        {/* Dark overlay for readability */}
        <div className="absolute inset-0 bg-background/60" />

        <div className="container relative z-10 flex flex-col items-center justify-center py-32 text-center md:py-44">
          <motion.div
            initial={{ opacity: 0, scale: 0.5, rotate: -3 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1, type: "spring", bounce: 0.4 }}
          >
            <h1 className="font-display text-8xl tracking-wider text-primary md:text-[10rem] text-glow leading-none drop-shadow-[0_0_60px_hsl(55_100%_50%/0.3)]">
              ComicVerse
            </h1>
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-6 max-w-xl text-xl text-muted-foreground font-body"
          >
            Discover, rate, and collect your favorite comics
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.7, type: "spring" }}
            className="mt-10 flex gap-4"
          >
            <Link to="/explore">
              <Button size="lg" className="bg-primary text-primary-foreground font-display text-lg tracking-wide hover:bg-primary/90 gap-2 neon-glow-primary hover:scale-110 transition-all duration-300 px-8 py-6">
                <Compass className="h-6 w-6" /> Explore Comics
              </Button>
            </Link>
          </motion.div>
        </div>

        <div className="section-divider" />
      </section>

      {/* Daily Comic Pick */}
      <DailyComicPick />
      <div className="section-divider" />

      {/* Featured */}
      {featured.length > 0 && (
        <section className="container py-16">
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="flex items-center gap-3 mb-8">
            <Sparkles className="h-6 w-6 text-accent" />
            <h2 className="font-display text-3xl text-foreground tracking-wide">Featured Comics</h2>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {featured.map((c, i) => (
              <motion.div key={c.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <ComicCard {...c} />
              </motion.div>
            ))}
          </div>
        </section>
      )}

      <div className="section-divider" />

      {/* Top Rated */}
      {topComics && topComics.length > 0 && (
        <section className="container py-16">
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="flex items-center gap-3 mb-8">
            <Zap className="h-6 w-6 text-secondary" />
            <h2 className="font-display text-3xl text-foreground tracking-wide text-glow-cyan">Top Rated</h2>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
            {topComics.map((c, i) => (
              <motion.div key={c.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
                <ComicCard {...c} />
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Category Sections */}
      {marvelComics.length > 0 && (
        <>
          <div className="section-divider" />
          <section className="container py-16">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-6 w-6 text-destructive" />
                <h2 className="font-display text-3xl text-foreground tracking-wide">Marvel</h2>
              </div>
              <Link to="/explore" className="text-sm text-muted-foreground hover:text-primary transition-colors">View all →</Link>
            </motion.div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
              {marvelComics.map((c, i) => (
                <motion.div key={c.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
                  <ComicCard {...c} />
                </motion.div>
              ))}
            </div>
          </section>
        </>
      )}

      {dcComics.length > 0 && (
        <>
          <div className="section-divider" />
          <section className="container py-16">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Zap className="h-6 w-6 text-primary" />
                <h2 className="font-display text-3xl text-foreground tracking-wide">DC Comics</h2>
              </div>
              <Link to="/explore" className="text-sm text-muted-foreground hover:text-primary transition-colors">View all →</Link>
            </motion.div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
              {dcComics.map((c, i) => (
                <motion.div key={c.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
                  <ComicCard {...c} />
                </motion.div>
              ))}
            </div>
          </section>
        </>
      )}

      {mangaComics.length > 0 && (
        <>
          <div className="section-divider" />
          <section className="container py-16">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Sparkles className="h-6 w-6 text-comic-pink" />
                <h2 className="font-display text-3xl text-foreground tracking-wide">Manga</h2>
              </div>
              <Link to="/explore" className="text-sm text-muted-foreground hover:text-primary transition-colors">View all →</Link>
            </motion.div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
              {mangaComics.map((c, i) => (
                <motion.div key={c.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
                  <ComicCard {...c} />
                </motion.div>
              ))}
            </div>
          </section>
        </>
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
