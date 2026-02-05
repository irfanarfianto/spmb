"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: string;
}

export function StaffTable({ initialUsers }: { initialUsers: UserProfile[] }) {
  const [users, setUsers] = useState<UserProfile[]>(initialUsers);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleDeleteClick = (id: string) => {
    setDeletingId(id);
    setIsDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingId) return;

    setLoading(true);
    try {
      // Note: In Supabase, deleting from 'profiles' table. 
      // Admin might need to delete from auth.users too, which requires a Service Role or Edge Function.
      // But for now, we follow the pattern of deleting the profile record.
      const { error } = await supabase
        .from("profiles")
        .delete()
        .eq("id", deletingId);

      if (error) throw error;

      setUsers(users.filter(u => u.id !== deletingId));
      toast.success("Akun berhasil dihapus dari sistem.");
      router.refresh();
    } catch (err) {
      toast.error("Gagal menghapus akun. Pastikan Anda memiliki hak akses yang cukup.");
      console.error(err);
    } finally {
      setLoading(false);
      setIsDialogOpen(false);
      setDeletingId(null);
    }
  };

  return (
    <div className="bg-card border rounded-2xl overflow-hidden shadow-sm">
      <div className="p-6 border-b bg-muted/30">
        <h3 className="font-bold">Daftar Akun Administrator & Staf</h3>
        <p className="text-xs text-muted-foreground">Kelola hak akses untuk seluruh staf sistem.</p>
      </div>
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead>Nama Lengkap</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center py-10 text-muted-foreground italic">
                Belum ada akun admin/staf tambahan.
              </TableCell>
            </TableRow>
          ) : (
            users.map((u) => (
              <TableRow key={u.id} className="hover:bg-muted/50 transition-colors">
                <TableCell className="font-bold text-foreground/90">{u.full_name}</TableCell>
                <TableCell className="text-muted-foreground">{u.email}</TableCell>
                <TableCell>
                  <Badge 
                    variant="outline"
                    className={cn(
                      "capitalize font-bold border-2 px-3 py-1 rounded-full text-[10px] tracking-wider",
                      u.role === "super_admin" && "bg-purple-500/10 text-purple-600 border-purple-200 dark:border-purple-800/30 dark:text-purple-400",
                      u.role === "admin" && "bg-emerald-500/10 text-emerald-600 border-emerald-200 dark:border-emerald-800/30 dark:text-emerald-400",
                      u.role === "department" && "bg-blue-500/10 text-blue-600 border-blue-200 dark:border-blue-800/30 dark:text-blue-400"
                    )}
                  >
                    {u.role.replace("_", " ")}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                    onClick={() => handleDeleteClick(u.id)}
                    disabled={u.role === 'super_admin'} // Prevent deleting super admins easily
                  >
                    <Trash2 size={18} />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[400px] rounded-2xl border-2">
          <DialogHeader>
            <div className="mx-auto w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <DialogTitle className="text-center text-xl font-bold">Hapus Akun Ini?</DialogTitle>
            <DialogDescription className="text-center">
              Tindakan ini tidak dapat dibatalkan. Pengguna tersebut akan kehilangan akses ke sistem secara instan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-center gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              disabled={loading}
              className="rounded-xl px-6"
            >
              Batal
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={loading}
              className="rounded-xl px-6 bg-red-600 hover:bg-red-700 shadow-lg shadow-red-600/20"
            >
              {loading ? <Loader2 className="animate-spin h-4 w-4" /> : "Ya, Hapus Akun"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
