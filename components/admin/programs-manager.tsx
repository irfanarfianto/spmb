"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, Trash2, Plus, GraduationCap } from "lucide-react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";

interface Program {
  id: number;
  name: string;
  degree_level: "S2" | "S3";
}

export function ProgramsManager() {
  const [loading, setLoading] = useState(true);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [newName, setNewName] = useState("");
  const [newDegree, setNewDegree] = useState<"S2" | "S3">("S2");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const supabase = createClient();

  const loadPrograms = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("study_programs")
      .select("*")
      .order("degree_level", { ascending: true })
      .order("name", { ascending: true });
      
    if (data) setPrograms(data as Program[]);
    setLoading(false);
  };

  useEffect(() => {
    loadPrograms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("study_programs").insert({
        name: newName,
        degree_level: newDegree
      });

      if (error) throw error;
      
      toast.success("Program Studi berhasil ditambahkan");
      setNewName("");
      loadPrograms();
    } catch (err) {
      console.error(err);
      toast.error("Gagal menambah program studi");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus Program Studi ini?")) return;
    try {
      const { error } = await supabase.from("study_programs").delete().eq("id", id);
      if (error) throw error;
      setPrograms(programs.filter(p => p.id !== id));
      toast.success("Program Studi dihapus");
    } catch {
      toast.error("Gagal menghapus (Mungkin ada pendaftar terkait)");
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-3">
       {/* Form Section */}
       <Card className="h-fit lg:col-span-1 border-2">
         <CardHeader>
           <CardTitle className="flex items-center gap-2 text-lg">
             <Plus className="text-emerald-600" /> Tambah Prodi
           </CardTitle>
           <CardDescription>
             Tambahkan Program Studi baru ke dalam sistem.
           </CardDescription>
         </CardHeader>
         <CardContent>
           <form onSubmit={handleAdd} className="space-y-4">
             <div className="space-y-2">
               <Label>Jenjang Pendidikan</Label>
               <Select value={newDegree} onValueChange={(v: "S2"|"S3") => setNewDegree(v)}>
                 <SelectTrigger>
                   <SelectValue />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="S2">S2 - Magister</SelectItem>
                   <SelectItem value="S3">S3 - Doktor</SelectItem>
                 </SelectContent>
               </Select>
             </div>
             <div className="space-y-2">
               <Label>Nama Program Studi</Label>
               <Input 
                 placeholder="Contoh: Manajemen Pendidikan Islam" 
                 value={newName} 
                 onChange={e => setNewName(e.target.value)} 
                 required 
               />
             </div>
             <Button className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={isSubmitting}>
               {isSubmitting ? <Loader2 className="animate-spin" /> : "Simpan Data"}
             </Button>
           </form>
         </CardContent>
       </Card>

       {/* List Section */}
       <div className="lg:col-span-2 bg-card rounded-2xl border shadow-sm overflow-hidden">
          <div className="p-6 border-b bg-muted/30">
            <h3 className="font-bold flex items-center gap-2">
              <GraduationCap className="text-emerald-600" size={20} /> Daftar Program Studi
            </h3>
            <p className="text-xs text-muted-foreground">List aktif program studi yang tersedia untuk pendaftaran.</p>
          </div>
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-[100px]">Jenjang</TableHead>
                <TableHead>Nama Program Studi</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-12"><Loader2 className="animate-spin mx-auto text-emerald-600" /></TableCell>
                </TableRow>
              ) : programs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-12 text-muted-foreground italic">Belum ada data program studi.</TableCell>
                </TableRow>
              ) : (
                programs.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-bold font-mono text-emerald-700">{p.degree_level}</TableCell>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell className="text-right">
                      <Button size="icon" variant="ghost" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(p.id)}>
                        <Trash2 size={16} />
                      </Button>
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
