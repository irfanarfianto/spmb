"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Calendar, MapPin, Clock, Users } from "lucide-react";
import { cn } from "@/lib/utils";

interface Schedule {
  id: number;
  exam_date: string;
  start_time: string;
  end_time: string;
  room_name: string;
  session_type: string;
  quota: number;
  filled: number;
}

export function ScheduleSelectionForm() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedSchedule, setSelectedSchedule] = useState<number | null>(null);
  const [currentSelection, setCurrentSelection] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function loadData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: enrollment } = await supabase
          .from("enrollments")
          .select("id, status")
          .eq("user_id", user.id)
          .maybeSingle();

        if (enrollment) {
          setIsVerified(enrollment.status === 'verified');
          
          const { data: existingSelection } = await supabase
            .from("enrollment_exams")
            .select("schedule_id")
            .eq("enrollment_id", enrollment.id)
            .maybeSingle();
          
          if (existingSelection) {
            setSelectedSchedule(existingSelection.schedule_id);
            setCurrentSelection(existingSelection.schedule_id);
          }
        }

        const { data: scheduleData } = await supabase
          .from("exam_schedules")
          .select("*")
          .order("exam_date", { ascending: true });

        if (scheduleData) setSchedules(scheduleData);
      } catch (err) {
        console.error(err);
        setError("Gagal memuat jadwal ujian");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [supabase]);

  const handleSelect = async () => {
    if (!selectedSchedule) return;
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please login first");

      const { data: enrollment } = await supabase
        .from("enrollments")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (!enrollment) throw new Error("Mohon lengkapi profil Anda terlebih dahulu");

      const schedule = schedules.find(s => s.id === selectedSchedule);
      if (schedule && schedule.filled >= schedule.quota && selectedSchedule !== currentSelection) {
        throw new Error("Kuota jadwal pilihan sudah penuh");
      }

      const { error: upsertError } = await supabase
        .from("enrollment_exams")
        .upsert({
          enrollment_id: enrollment.id,
          schedule_id: selectedSchedule
        });

      if (upsertError) throw upsertError;

      setSuccess(true);
      setCurrentSelection(selectedSchedule);
      
      setTimeout(() => {
        router.push("/applicant");
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-emerald-500" /></div>;

  if (!isVerified) {
    return (
      <div className="p-16 border-2 border-dashed border-zinc-200 dark:border-white/10 rounded-[2rem] flex flex-col items-center justify-center text-center gap-6 bg-zinc-500/5 backdrop-blur-sm animate-in fade-in zoom-in-95 duration-700">
        <div className="w-20 h-20 bg-amber-500/10 rounded-3xl flex items-center justify-center text-amber-500">
          <MapPin size={40} />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black italic tracking-tight text-foreground">Pemilihan Jadwal Terkunci</h2>
          <p className="text-sm text-muted-foreground max-w-sm font-medium leading-relaxed">
            Anda baru dapat memilih jadwal ujian setelah berkas pendaftaran Anda <span className="text-emerald-600 dark:text-emerald-400 font-black underline decoration-2 cursor-help">DIVERIFIKASI</span> oleh staf program studi.
          </p>
        </div>
        <Button variant="outline" onClick={() => router.push("/applicant/documents")} className="rounded-xl font-bold uppercase tracking-widest text-[10px] h-10 px-8 border-emerald-500/20">
          Cek Berkas Saya
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {error && (
        <Alert variant="destructive" className="rounded-2xl border-red-500/20 bg-red-500/5">
          <AlertDescription className="font-bold text-xs">{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert className="rounded-2xl border-emerald-500/20 bg-emerald-500/5 text-emerald-700 dark:text-emerald-400">
          <AlertDescription className="font-bold text-xs">✓ Jadwal ujian berhasil dikonfirmasi!</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4">
        {schedules.map((s) => {
          const isFull = s.filled >= s.quota && s.id !== currentSelection;
          const isSelected = selectedSchedule === s.id;

          return (
            <div 
              key={s.id}
              onClick={() => !isFull && setSelectedSchedule(s.id)}
              className={cn(
                "p-6 rounded-[2rem] border-2 transition-all duration-300 flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden group",
                isSelected 
                  ? "border-emerald-500 bg-emerald-500/5 shadow-xl shadow-emerald-500/10" 
                  : "border-zinc-100 dark:border-white/5 bg-white/50 dark:bg-white/5 hover:border-emerald-500/30",
                isFull ? "opacity-50 cursor-not-allowed grayscale bg-zinc-100/30" : "cursor-pointer active:scale-[0.98]"
              )}
            >
              {isSelected && (
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-3xl" />
              )}
              
              <div className="flex flex-col gap-3 relative z-10 w-full md:w-auto">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "p-2 rounded-xl transition-colors",
                    isSelected ? "bg-emerald-500 text-white" : "bg-emerald-500/10 text-emerald-600"
                  )}>
                    <Calendar size={20} />
                  </div>
                  <h3 className="font-black text-xl tracking-tight uppercase">
                    {new Date(s.exam_date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </h3>
                </div>
                
                <div className="flex flex-wrap items-center gap-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground/80">
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-zinc-100 dark:bg-white/5 rounded-full">
                    <Clock size={12} className="text-emerald-500" /> 
                    {s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)} WIB
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-zinc-100 dark:bg-white/5 rounded-full">
                    <MapPin size={12} className="text-emerald-500" /> 
                    {s.room_name}
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-zinc-100 dark:bg-white/5 rounded-full">
                    <Users size={12} className="text-emerald-500" /> 
                    {s.session_type === 'session_1' ? 'Pagi' : 'Siang'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-8 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0">
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-1">Ketersediaan</p>
                  <p className={cn(
                    "text-xl font-black",
                    isFull ? "text-red-500" : "text-emerald-600 dark:text-emerald-400"
                  )}>
                    {s.filled}<span className="text-muted-foreground/40 mx-1">/</span>{s.quota}
                  </p>
                </div>
                <div className={cn(
                  "w-8 h-8 rounded-full border-4 flex items-center justify-center transition-all duration-500",
                  isSelected ? "border-emerald-500 bg-emerald-500" : "border-zinc-200 dark:border-white/10"
                )}>
                  {isSelected && <div className="w-2 h-2 bg-white rounded-full animate-pulse" />}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Button 
        className="w-full h-16 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-emerald-500/20 transition-all active:scale-95 disabled:opacity-40" 
        onClick={handleSelect}
        disabled={saving || !selectedSchedule || selectedSchedule === currentSelection}
      >
        {saving ? <Loader2 className="animate-spin mr-2" /> : "Konfirmasi Sesi Ujian"}
      </Button>
    </div>
  );
}
