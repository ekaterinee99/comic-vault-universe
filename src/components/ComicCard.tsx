import { Link } from "react-router-dom";
import { Star, Heart } from "lucide-react";
import { motion } from "framer-motion";
import { useFavorite } from "@/hooks/useFavorites";
import { useAuth } from "@/lib/auth";

interface ComicCardProps {
  id: string;
  title: string;
  description?: string | null;
  image_url?: string | null;
  genre?: string | null;
  category?: string | null;
  averageRating?: number;
}

export default function ComicCard({ id, title, description, image_url, genre, category, averageRating }: ComicCardProps) {
  const { user } = useAuth();
  const { isFavorite, toggle } = useFavorite(id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="group relative"
    >
      <Link to={`/comic/${id}`} className="block comic-card">
        <div className="aspect-[2/3] overflow-hidden bg-muted relative">
          {image_url ? (
            <img
              src={image_url}
              alt={title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              onError={(e) => {
                const target = e.currentTarget;
                target.onerror = null;
                target.src = '/placeholder.svg';
                target.className = 'h-full w-full object-contain p-8 opacity-30';
              }}
            />
          ) : (
            <div className="flex h-full items-center justify-center font-display text-4xl text-muted-foreground/20">
              {title[0]}
            </div>
          )}

          {/* Overlay gradient on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {category && category !== 'other' && (
            <span className="absolute top-2 right-2 rounded-sm bg-primary/90 px-2 py-0.5 text-xs font-bold text-primary-foreground uppercase tracking-wider">
              {category}
            </span>
          )}
          {genre && (
            <span className="absolute top-2 left-2 rounded-sm bg-secondary/90 px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
              {genre}
            </span>
          )}
        </div>
        <div className="p-3">
          <h3 className="font-display text-lg leading-tight text-foreground truncate tracking-wide">{title}</h3>
          {description && (
            <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{description}</p>
          )}
          <div className="mt-2 flex items-center justify-between">
            {averageRating !== undefined && averageRating > 0 ? (
              <div className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                <span className="text-xs font-semibold text-primary">{averageRating.toFixed(1)}</span>
              </div>
            ) : (
              <span />
            )}
          </div>
        </div>
      </Link>

      {/* Favorite button */}
      {user && (
        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(); }}
          className="absolute bottom-14 right-3 z-10 p-1.5 rounded-full bg-background/70 backdrop-blur-sm border border-border/50 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
        >
          <Heart className={`h-4 w-4 transition-colors ${isFavorite ? 'fill-accent text-accent' : 'text-muted-foreground hover:text-accent'}`} />
        </button>
      )}
    </motion.div>
  );
}
