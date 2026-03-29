import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { useAdmin } from "@/hooks/useAdmin";
import { useComics } from "@/hooks/useComics";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Pencil, Trash2, Plus, Shield, LogOut } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";

const CATEGORIES = ["marvel", "manga", "dc", "other"];

interface ComicForm {
  title: string;
  description: string;
  image_url: string;
  category: string;
  author: string;
  genre: string;
}

const emptyForm: ComicForm = { title: "", description: "", image_url: "", category: "marvel", author: "", genre: "" };

export default function AdminDashboard() {
  const { user, loading: authLoading, signOut } = useAuth();
  const { data: isAdmin, isLoading: roleLoading } = useAdmin();
  const { data: comics, isLoading: comicsLoading } = useComics();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<ComicForm>(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  if (authLoading || roleLoading) {
    return <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">Loading...</div>;
  }

  if (!user) return <Navigate to="/auth" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error("Title is required"); return; }

    if (editId) {
      const { error } = await supabase.from("comics").update({
        title: form.title,
        description: form.description || null,
        image_url: form.image_url || null,
        category: form.category,
        author: form.author || null,
        genre: form.genre || null,
      }).eq("id", editId);
      if (error) { toast.error("Failed to update: " + error.message); return; }
      toast.success("Comic updated");
    } else {
      const { error } = await supabase.from("comics").insert({
        title: form.title,
        description: form.description || null,
        image_url: form.image_url || null,
        category: form.category,
        author: form.author || null,
        genre: form.genre || null,
      });
      if (error) { toast.error("Failed to add: " + error.message); return; }
      toast.success("Comic added");
    }

    setForm(emptyForm);
    setEditId(null);
    setDialogOpen(false);
    queryClient.invalidateQueries({ queryKey: ["comics"] });
  };

  const handleEdit = (comic: any) => {
    setForm({
      title: comic.title,
      description: comic.description || "",
      image_url: comic.image_url || "",
      category: comic.category || "other",
      author: comic.author || "",
      genre: comic.genre || "",
    });
    setEditId(comic.id);
    setDialogOpen(true);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    const { error } = await supabase.from("comics").delete().eq("id", id);
    if (error) { toast.error("Failed to delete: " + error.message); return; }
    toast.success("Comic deleted");
    queryClient.invalidateQueries({ queryKey: ["comics"] });
  };

  const openAdd = () => {
    setForm(emptyForm);
    setEditId(null);
    setDialogOpen(true);
  };

  return (
    <div className="container py-8 max-w-5xl">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="font-display text-3xl text-primary tracking-wider">Admin Dashboard</h1>
          </div>
          <div className="flex gap-2">
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={openAdd} className="gap-1">
                  <Plus className="h-4 w-4" /> Add Comic
                </Button>
              </DialogTrigger>
              <DialogContent className="glass border-border">
                <DialogHeader>
                  <DialogTitle className="font-display text-primary">
                    {editId ? "Edit Comic" : "Add New Comic"}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-3 mt-2">
                  <div>
                    <Label>Title *</Label>
                    <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1 bg-muted/50" />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1 bg-muted/50" />
                  </div>
                  <div>
                    <Label>Image URL</Label>
                    <Input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="mt-1 bg-muted/50" />
                  </div>
                  <div>
                    <Label>Category</Label>
                    <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                      <SelectTrigger className="mt-1 bg-muted/50"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Author</Label>
                    <Input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className="mt-1 bg-muted/50" />
                  </div>
                  <div>
                    <Label>Genre</Label>
                    <Input value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} className="mt-1 bg-muted/50" />
                  </div>
                  <Button onClick={handleSave} className="w-full mt-2">
                    {editId ? "Update Comic" : "Add Comic"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            <Button variant="ghost" size="icon" onClick={() => signOut()} title="Sign Out">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="glass rounded-xl border border-border/50 overflow-hidden">
          {comicsLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading comics...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {comics?.map((comic) => (
                  <TableRow key={comic.id}>
                    <TableCell className="font-medium">{comic.title}</TableCell>
                    <TableCell className="capitalize">{comic.category || "other"}</TableCell>
                    <TableCell>{comic.author || "—"}</TableCell>
                    <TableCell>{comic.averageRating.toFixed(1)} ★</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(comic)} title="Edit">
                          <Pencil className="h-4 w-4 text-primary" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(comic.id, comic.title)} title="Delete">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </motion.div>
    </div>
  );
}
