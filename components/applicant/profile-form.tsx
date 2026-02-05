"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface Program {
  id: number;
  name: string;
  degree_level: string;
}

export function ProfileForm() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    fullName: "",
    jenjang: "S2", // Default filter
    programId: "",
    whatsappNumber: "",
    lastEducation: "",
    dateOfBirth: "",
  });

  const supabase = createClient();

  useEffect(() => {
    async function loadData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Load profiles
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        // Load programs
        const { data: prodiData } = await supabase
          .from("study_programs")
          .select("*")
          .order("name", { ascending: true });

        // Check if already has enrollment
        const { data: enrollmentData } = await supabase
          .from("enrollments")
          .select("program_id, study_programs(degree_level)")
          .eq("user_id", user.id)
          .maybeSingle();

        const enrollment = enrollmentData as { 
          program_id: number; 
          study_programs: { degree_level: string }; 
        } | null;

        setFormData({
          fullName: profile?.full_name || "",
          jenjang: enrollment?.study_programs?.degree_level || "S2",
          programId: enrollment?.program_id?.toString() || "",
          whatsappNumber: profile?.whatsapp_number || "",
          lastEducation: profile?.last_education || "",
          dateOfBirth: profile?.date_of_birth || "",
        });
        
        if (prodiData) setPrograms(prodiData);
      } catch (err) {
        console.error(err);
        setError("Gagal memuat data");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [supabase]);

  const filteredPrograms = programs.filter(p => p.degree_level === formData.jenjang);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user found");

      // 1. Update Profile Nama & Data Tambahan
      const { error: profileError } = await supabase.from("profiles").update({ 
        full_name: formData.fullName,
        whatsapp_number: formData.whatsappNumber,
        last_education: formData.lastEducation,
        date_of_birth: formData.dateOfBirth
      }).eq("id", user.id);

      if (profileError) throw profileError;

      // 2. Check if enrollment exists
      const { data: existing } = await supabase
        .from("enrollments")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (existing) {
        await supabase.from("enrollments")
          .update({ program_id: parseInt(formData.programId), updated_at: new Date().toISOString() })
          .eq("user_id", user.id);
      } else {
        const enrollNo = `PMB-${Math.floor(1000 + Math.random() * 9000)}`;
        await supabase.from("enrollments").insert({
          user_id: user.id,
          program_id: parseInt(formData.programId),
          enrollment_number: enrollNo,
          status: 'submitted'
        });
      }

      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan sistem");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-emerald-500" /></div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-3xl">
      {error && (
        <Alert variant="destructive" className="rounded-2xl border-red-500/20 bg-red-500/5">
          <AlertDescription className="font-bold text-xs">{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert className="rounded-2xl border-emerald-500/20 bg-emerald-500/5 text-emerald-700 dark:text-emerald-400">
          <AlertDescription className="font-bold text-xs">✓ Data profil berhasil diperbarui!</AlertDescription>
        </Alert>
      )}
      
      <div className="grid md:grid-cols-2 gap-6 bg-zinc-100/30 dark:bg-white/5 p-6 rounded-3xl border border-black/5 dark:border-white/5">
        <div className="space-y-2">
          <Label htmlFor="fullName" className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Nama Lengkap</Label>
          <Input 
            id="fullName" 
            value={formData.fullName} 
            onChange={(e) => setFormData({...formData, fullName: e.target.value})}
            className="h-14 bg-background border-transparent ring-1 ring-border rounded-2xl px-5 font-semibold focus:ring-emerald-500/50"
            required 
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="whatsapp" className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Nomor WhatsApp Aktif</Label>
          <Input 
            id="whatsapp" 
            placeholder="0812XXXXXXXX"
            value={formData.whatsappNumber} 
            onChange={(e) => setFormData({...formData, whatsappNumber: e.target.value})}
            className="h-14 bg-background border-transparent ring-1 ring-border rounded-2xl px-5 font-mono font-semibold focus:ring-emerald-500/50"
            required 
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 bg-zinc-100/30 dark:bg-white/5 p-6 rounded-3xl border border-black/5 dark:border-white/5">
        <div className="space-y-2">
          <Label htmlFor="education" className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Pendidikan Terakhir</Label>
          <Input 
            id="education" 
            placeholder="Contoh: S1 Teknik Informatika"
            value={formData.lastEducation} 
            onChange={(e) => setFormData({...formData, lastEducation: e.target.value})}
            className="h-14 bg-background border-transparent ring-1 ring-border rounded-2xl px-5 font-semibold focus:ring-emerald-500/50"
            required 
          />
        </div>

        <div className="space-y-2 flex flex-col">
          <Label htmlFor="dob" className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">Tanggal Lahir</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "h-14 bg-background border-transparent ring-1 ring-border rounded-2xl px-5 font-semibold justify-start text-left focus:ring-emerald-500/50",
                  !formData.dateOfBirth && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4 text-emerald-500" />
                {formData.dateOfBirth ? format(new Date(formData.dateOfBirth), "PPP") : <span>Pilih Tanggal</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 rounded-2xl border-none shadow-2xl">
              <Calendar
                mode="single"
                selected={formData.dateOfBirth ? new Date(formData.dateOfBirth) : undefined}
                onSelect={(d) => setFormData({...formData, dateOfBirth: d ? format(d, "yyyy-MM-dd") : ""})}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 bg-emerald-500/5 p-6 rounded-3xl border border-emerald-500/10">
        <div className="space-y-2">
          <Label htmlFor="jenjang" className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400 ml-1">Jenjang Pilihan</Label>
          <Select 
            value={formData.jenjang} 
            onValueChange={(value: string) => setFormData({...formData, jenjang: value, programId: ""})}
          >
            <SelectTrigger className="h-14 bg-background border-transparent ring-1 ring-emerald-500/20 rounded-2xl px-5 font-bold text-emerald-700 dark:text-emerald-400">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              <SelectItem value="S2">Program Magister (S2)</SelectItem>
              <SelectItem value="S3">Program Doktor (S3)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="program" className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400 ml-1">Program Studi ({formData.jenjang})</Label>
          <Select 
            value={formData.programId} 
            onValueChange={(value: string) => setFormData({...formData, programId: value})}
            disabled={!formData.jenjang}
          >
            <SelectTrigger className="h-14 bg-background border-transparent ring-1 ring-emerald-500/20 rounded-2xl px-5 font-bold">
              <SelectValue placeholder="Pilih Prodi" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              {filteredPrograms.map((p) => (
                <SelectItem key={p.id} value={p.id.toString()}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button 
        type="submit" 
        className="h-14 w-full md:w-auto md:px-12 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-emerald-500/20 transition-all active:scale-95 disabled:opacity-50"
        disabled={saving}
      >
        {saving ? (
          <span className="flex items-center gap-2 italic">
            <Loader2 className="animate-spin" size={18} /> Menyimpan...
          </span>
        ) : "Simpan & Lanjutkan"}
      </Button>
    </form>
  );
}
