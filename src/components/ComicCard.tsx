import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import { motion } from "framer-motion";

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
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Link to={`/comic/${id}`} className="block comic-card group">
        <div className="aspect-[2/3] overflow-hidden bg-muted relative">
          {image_url ? (
            <img
              src={image_url}
              alt={title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-display text-3xl text-muted-foreground/30">
              {title[0]}
            </div>
          )}
          {category && category !== 'other' && (
            <span className="absolute top-2 right-2 rounded-sm bg-primary/90 px-2 py-0.5 text-xs font-bold text-primary-foreground uppercase">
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
          <h3 className="font-display text-lg leading-tight text-foreground truncate">{title}</h3>
          {description && (
            <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{description}</p>
          )}
          {averageRating !== undefined && averageRating > 0 && (
            <div className="mt-2 flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-primary text-primary" />
              <span className="text-xs font-semibold text-primary">{averageRating.toFixed(1)}</span>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
