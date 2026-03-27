import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import ComicCard from "@/components/ComicCard";
import { useComics, ComicWithRating } from "@/hooks/useComics";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Target, ArrowLeft, RotateCcw, Sparkles, Eye } from "lucide-react";

interface Question {
  emoji: string;
  question: string;
  options: { label: string; emoji: string; tags: string[] }[];
}

const QUESTIONS: Question[] = [
  {
    emoji: "⚡",
    question: "What kind of stories do you enjoy?",
    options: [
      { label: "Action-packed battles", emoji: "💥", tags: ["marvel", "dc"] },
      { label: "Epic adventures", emoji: "🗺️", tags: ["manga"] },
      { label: "Dark & gritty tales", emoji: "🌑", tags: ["dc", "other"] },
      { label: "Light-hearted comedy", emoji: "😂", tags: ["manga"] },
    ],
  },
  {
    emoji: "🎭",
    question: "Choose a vibe:",
    options: [
      { label: "Heroic & Iconic", emoji: "🦸", tags: ["marvel", "dc"] },
      { label: "Emotional & Deep", emoji: "💔", tags: ["manga", "other"] },
      { label: "Funny & Wild", emoji: "🤪", tags: ["manga"] },
      { label: "Intense & Suspenseful", emoji: "🔥", tags: ["dc", "other"] },
    ],
  },
  {
    emoji: "🌍",
    question: "Pick a world:",
    options: [
      { label: "Superheroes", emoji: "🦇", tags: ["dc", "marvel"] },
      { label: "Pirates & Ninjas", emoji: "🏴‍☠️", tags: ["manga"] },
      { label: "Sci-fi & Fantasy", emoji: "🚀", tags: ["other", "manga"] },
      { label: "Mythology & Legends", emoji: "⚔️", tags: ["dc", "marvel"] },
    ],
  },
  {
    emoji: "🎨",
    question: "What art style appeals to you?",
    options: [
      { label: "Bold & Colorful", emoji: "🎨", tags: ["marvel", "dc"] },
      { label: "Black & White manga panels", emoji: "📖", tags: ["manga"] },
      { label: "Gritty & Realistic", emoji: "🖤", tags: ["dc", "other"] },
      { label: "Stylized & Unique", emoji: "✨", tags: ["other"] },
    ],
  },
];

export default function Quiz() {
  const { data: comics } = useComics();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);

  const selectAnswer = (optionIdx: number) => {
    const next = [...answers];
    next[step] = optionIdx;
    setAnswers(next);

    if (step < QUESTIONS.length - 1) {
      setTimeout(() => setStep(step + 1), 300);
    } else {
      setTimeout(() => setShowResults(true), 400);
    }
  };

  const recommended = useMemo<ComicWithRating[]>(() => {
    if (!showResults || !comics) return [];

    const tagScores: Record<string, number> = {};
    answers.forEach((optIdx, qIdx) => {
      const tags = QUESTIONS[qIdx]?.options[optIdx]?.tags || [];
      tags.forEach((t) => {
        tagScores[t] = (tagScores[t] || 0) + 1;
      });
    });

    const sorted = Object.entries(tagScores).sort((a, b) => b[1] - a[1]);
    const topCategories = sorted.slice(0, 2).map(([cat]) => cat);

    const matches = comics
      .filter((c) => topCategories.includes(c.category || "other"))
      .sort((a, b) => b.averageRating - a.averageRating)
      .slice(0, 3);

    if (matches.length === 0) {
      return [...comics].sort((a, b) => b.averageRating - a.averageRating).slice(0, 3);
    }
    return matches;
  }, [showResults, comics, answers]);

  const addToCollection = async (comicId: string) => {
    if (!user) {
      toast.error("Please log in to add to collection");
      return;
    }
    const { error } = await supabase
      .from("collections")
      .upsert({ user_id: user.id, comic_id: comicId }, { onConflict: "user_id,comic_id" });
    if (error) toast.error("Failed to add");
    else toast.success("Added to collection!");
  };

  const reset = () => {
    setStep(0);
    setAnswers([]);
    setShowResults(false);
  };

  const currentQ = QUESTIONS[step];
  const progress = showResults ? 100 : ((step + (answers[step] !== undefined ? 1 : 0)) / QUESTIONS.length) * 100;

  return (
    <div className="min-h-screen">
      <div className="container py-10 max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-2">
            <Target className="h-7 w-7 text-primary" />
            <h1 className="font-display text-4xl md:text-5xl text-foreground tracking-wide text-glow">
              Find Your Perfect Comic
            </h1>
          </div>
          <p className="text-muted-foreground mb-8">
            Answer a few quick questions and we'll match you with comics you'll love
          </p>
        </motion.div>

        {/* Progress bar */}
        <div className="w-full h-2 rounded-full bg-muted mb-10 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        <AnimatePresence mode="wait">
          {!showResults ? (
            <motion.div
              key={`q-${step}`}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.3 }}
            >
              <div className="glass rounded-2xl p-8">
                <p className="text-sm text-muted-foreground mb-2">
                  Question {step + 1} of {QUESTIONS.length}
                </p>
                <h2 className="font-display text-2xl md:text-3xl text-foreground tracking-wide mb-6">
                  {currentQ.emoji} {currentQ.question}
                </h2>

                <div className="grid gap-3">
                  {currentQ.options.map((opt, i) => {
                    const selected = answers[step] === i;
                    return (
                      <motion.button
                        key={i}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => selectAnswer(i)}
                        className={`w-full text-left px-5 py-4 rounded-xl border-2 transition-all duration-200 ${
                          selected
                            ? "border-primary bg-primary/10 text-foreground neon-glow-primary"
                            : "border-border bg-muted/30 text-muted-foreground hover:border-primary/50 hover:text-foreground"
                        }`}
                      >
                        <span className="text-xl mr-3">{opt.emoji}</span>
                        <span className="font-medium">{opt.label}</span>
                      </motion.button>
                    );
                  })}
                </div>

                {step > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setStep(step - 1)}
                    className="mt-6 text-muted-foreground hover:text-foreground gap-1"
                  >
                    <ArrowLeft className="h-4 w-4" /> Back
                  </Button>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div className="glass rounded-2xl p-8 text-center mb-8">
                <Sparkles className="h-10 w-10 text-accent mx-auto mb-3" />
                <h2 className="font-display text-3xl text-foreground tracking-wide mb-2">
                  Your Perfect Comics
                </h2>
                <p className="text-muted-foreground">
                  Based on your answers, we think you'll love these!
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
                {recommended.map((c) => (
                  <div key={c.id} className="flex flex-col">
                    <ComicCard {...c} />
                    <div className="flex gap-2 mt-2">
                      <Link to={`/comic/${c.id}`} className="flex-1">
                        <Button size="sm" variant="outline" className="w-full gap-1 border-primary/50 text-primary hover:bg-primary/10">
                          <Eye className="h-3.5 w-3.5" /> View Details
                        </Button>
                      </Link>
                      {user && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => addToCollection(c.id)}
                          className="flex-1 border-accent/50 text-accent hover:bg-accent/10"
                        >
                          + Collect
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-center">
                <Button onClick={reset} variant="outline" className="gap-2 border-border text-muted-foreground hover:text-foreground">
                  <RotateCcw className="h-4 w-4" /> Take Quiz Again
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
