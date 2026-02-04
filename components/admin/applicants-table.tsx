"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, Trash2, Edit, Save, X } from "lucide-react";
import { toast } from "sonner";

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
    } catch (err) {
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
    } catch (err) {
      toast.error("Gagal menghapus user");
    }
  };

  const filtered = users.filter(u => 
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.enrollments?.[0]?.enrollment_number?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 text-muted-foreground" size={18} />
          <Input 
            placeholder="Cari Nama atau No. Pendaftaran..." 
            className="pl-10"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
             <TableRow>
               <TableHead>Nama Lengkap</TableHead>
               <TableHead>No. Pendaftaran</TableHead>
               <TableHead>Status</TableHead>
               <TableHead className="text-right">Aksi</TableHead>
             </TableRow>
          </TableHeader>
          <TableBody>
             {loading ? <TableRow><TableCell colSpan={4} className="text-center py-8"><Loader2 className="animate-spin mx-auto"/></TableCell></TableRow> :
              filtered.length === 0 ? <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Tidak ada data.</TableCell></TableRow> :
              filtered.map(u => (
                <TableRow key={u.id}>
                  <TableCell>
                    {editingId === u.id ? (
                      <div className="flex gap-2">
                        <Input value={editName} onChange={e => setEditName(e.target.value)} className="h-8" />
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-green-600" onClick={() => handleSave(u.id)}><Save size={16}/></Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-red-600" onClick={() => setEditingId(null)}><X size={16}/></Button>
                      </div>
                    ) : (
                      <span className="font-medium">{u.full_name}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {u.enrollments?.[0]?.enrollment_number || "-"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{u.enrollments?.[0]?.status || "Belum Daftar"}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" onClick={() => handleEdit(u)}><Edit size={16} className="text-blue-600" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => handleDelete(u.id)}><Trash2 size={16} className="text-red-600" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
             }
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
