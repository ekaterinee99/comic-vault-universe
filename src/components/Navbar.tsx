import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { BookOpen, Compass, FolderHeart, User, LogOut, Menu, X, Target } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const navLinks = [
    { to: "/", label: "Home", icon: BookOpen },
    { to: "/explore", label: "Explore", icon: Compass },
    { to: "/quiz", label: "Quiz", icon: Target },
    ...(user
      ? [
          { to: "/collections", label: "Collections", icon: FolderHeart },
          { to: "/profile", label: "Profile", icon: User },
        ]
      : []),
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-border/50 glass-strong">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="font-display text-2xl tracking-wider text-primary text-glow hover:scale-105 transition-transform">
          ComicVerse
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all duration-200"
            >
              <l.icon className="h-4 w-4" />
              {l.label}
            </Link>
          ))}
          {user ? (
            <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-muted-foreground hover:text-primary ml-2">
              <LogOut className="h-4 w-4 mr-1" /> Sign Out
            </Button>
          ) : (
            <Link to="/auth" className="ml-2">
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold neon-glow-primary hover:scale-105 transition-transform">
                Login / Register
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden text-foreground" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-border/50 glass overflow-hidden"
          >
            <div className="p-4 space-y-2">
              {navLinks.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors"
                >
                  <l.icon className="h-4 w-4" />
                  {l.label}
                </Link>
              ))}
              {user ? (
                <button onClick={handleSignOut} className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-primary w-full rounded-lg hover:bg-primary/5 transition-colors">
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              ) : (
                <Link to="/auth" onClick={() => setMobileOpen(false)}>
                  <Button size="sm" className="w-full bg-primary text-primary-foreground">Login / Register</Button>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
