"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, Trash2, Edit, Save, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ApplicantProfile {
  id: string;
  full_name: string;
  email: string; // From auth.users join needed? No, profiles usually just have meta. Wait, email is in auth.users.
  whatsapp_number?: string;
  created_at: string;
  enrollments?: { enrollment_number: string; status: string }[];
}

export function ApplicantsTable() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<ApplicantProfile[]>([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  
  const supabase = createClient();


  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Profiles first
      const { data: profiles, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("role", "applicant")
        .order("updated_at", { ascending: false })
        .limit(50);

      if (profileError) throw profileError;

      if (!profiles || profiles.length === 0) {
        setUsers([]);
        setLoading(false);
        return;
      }

      // 2. Fetch Enrollments for these profiles
      const userIds = profiles.map(p => p.id);
      const { data: enrollments, error: enrollError } = await supabase
        .from("enrollments")
        .select("user_id, enrollment_number, status")
        .in("user_id", userIds);
      
      if (enrollError) throw enrollError;

      // 3. Combine Data
      const combined = profiles.map((profile) => {
        const userEnrollment = enrollments?.find(e => e.user_id === profile.id);
        
        // Structure match the usage: enrollments usually is an array in joins, 
        // but we can just mock it as an array or change the type slightly.
        // Existing code expects: enrollments?: { enrollment_number: string; status: string }[]
        const enrolls = userEnrollment ? [userEnrollment] : [];
        
        return {
          ...profile,
          enrollments: enrolls
        };
      });

      setUsers(combined as unknown as ApplicantProfile[]);
    } catch (err) {
      console.error(err);
      toast.error("Gagal memuat data pendaftar");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEdit = (user: ApplicantProfile) => {
    setEditingId(user.id);
    setEditName(user.full_name);
  };

  const handleSave = async (id: string) => {
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: editName })
        .eq("id", id);
      
      if (error) throw error;
      
      setUsers(users.map(u => u.id === id ? { ...u, full_name: editName } : u));
      setEditingId(null);
      toast.success("Berhasil update nama user");
    } catch {
      toast.error("Gagal update user");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin hapus user ini? Data pendaftaran juga akan hilang.")) return;
    try {
      // Delete from profiles (Cascade should handle auth? No, usually delete from Auth triggers profile delete.
      // But we can't delete from Auth via Client SDK easily.
      // We will delete profile, and hopefully logic exists to cleanup.
      // Actually usually we delete from 'profiles' and if 'ON DELETE CASCADE' is not set inversely, auth remains.
      // For now, let's just delete the profile row.
      const { error } = await supabase.from("profiles").delete().eq("id", id);
      if (error) throw error;
      setUsers(users.filter(u => u.id !== id));
      toast.success("User berhasil dihapus");
    } catch {
      toast.error("Gagal menghapus user");
    }
  };

  const filtered = users.filter(u => 
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.enrollments?.[0]?.enrollment_number?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-3 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" size={20} />
          <Input 
            placeholder="Cari pendaftar berdasarkan nama atau nomor..." 
            className="pl-11 h-12 bg-card border-border/50 rounded-2xl focus:ring-emerald-500/20 shadow-sm transition-all"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
             <TableRow>
               <TableHead className="font-bold uppercase text-[10px] tracking-widest pl-6">Nama Lengkap</TableHead>
               <TableHead className="font-bold uppercase text-[10px] tracking-widest">No. Pendaftaran</TableHead>
               <TableHead className="font-bold uppercase text-[10px] tracking-widest text-center">Status</TableHead>
               <TableHead className="text-right font-bold uppercase text-[10px] tracking-widest pr-6">Aksi</TableHead>
             </TableRow>
          </TableHeader>
          <TableBody>
             {loading ? (
               <TableRow><TableCell colSpan={4} className="text-center py-20"><Loader2 className="animate-spin mx-auto text-emerald-500"/></TableCell></TableRow>
             ) : filtered.length === 0 ? (
               <TableRow><TableCell colSpan={4} className="text-center py-20 text-muted-foreground font-medium italic">Tidak ada data pendaftar yang ditemukan.</TableCell></TableRow>
             ) : (
               filtered.map(u => (
                 <TableRow key={u.id} className="hover:bg-muted/30 transition-colors">
                   <TableCell className="pl-6 py-4">
                     {editingId === u.id ? (
                       <div className="flex gap-2">
                         <Input value={editName} onChange={e => setEditName(e.target.value)} className="h-9 rounded-xl font-bold" />
                         <Button size="icon" variant="ghost" className="h-9 w-9 text-emerald-600 hover:bg-emerald-50 rounded-xl" onClick={() => handleSave(u.id)}><Save size={18}/></Button>
                         <Button size="icon" variant="ghost" className="h-9 w-9 text-red-600 hover:bg-red-50 rounded-xl" onClick={() => setEditingId(null)}><X size={18}/></Button>
                       </div>
                     ) : (
                       <span className="font-bold text-foreground/90">{u.full_name}</span>
                     )}
                   </TableCell>
                   <TableCell className="font-mono text-xs font-bold text-muted-foreground">
                     {u.enrollments?.[0]?.enrollment_number || "-"}
                   </TableCell>
                   <TableCell className="text-center">
                     <Badge 
                       variant="outline" 
                       className={cn(
                         "rounded-full px-3 py-1 font-bold text-[10px] tracking-wider capitalize border-2",
                         u.enrollments?.[0]?.status === 'verified' 
                           ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" 
                           : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                       )}
                     >
                       {u.enrollments?.[0]?.status || "Belum Daftar"}
                     </Badge>
                   </TableCell>
                   <TableCell className="text-right pr-6">
                     <div className="flex justify-end gap-2">
                       <Button 
                         size="icon" 
                         variant="ghost" 
                         className="h-9 w-9 text-muted-foreground hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 rounded-xl transition-all"
                         onClick={() => handleEdit(u)}
                       >
                         <Edit size={18} />
                       </Button>
                       <Button 
                         size="icon" 
                         variant="ghost" 
                         className="h-9 w-9 text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all"
                         onClick={() => handleDelete(u.id)}
                       >
                         <Trash2 size={18} />
                       </Button>
                     </div>
                   </TableCell>
                 </TableRow>
               ))
             )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
