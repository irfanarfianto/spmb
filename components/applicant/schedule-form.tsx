"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Calendar, MapPin, Clock, Users } from "lucide-react";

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

        // Fetch enrollment status
        const { data: enrollment } = await supabase
          .from("enrollments")
          .select("id, status")
          .eq("user_id", user.id)
          .single();

        if (enrollment) {
          setIsVerified(enrollment.status === 'verified');
          
          const { data: existingSelection } = await supabase
            .from("enrollment_exams")
            .select("schedule_id")
            .eq("enrollment_id", enrollment.id)
            .single();
          
          if (existingSelection) {
            setSelectedSchedule(existingSelection.schedule_id);
            setCurrentSelection(existingSelection.schedule_id);
          }
        }

        // Fetch available schedules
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

      // Check quota
      const schedule = schedules.find(s => s.id === selectedSchedule);
      if (schedule && schedule.filled >= schedule.quota && selectedSchedule !== currentSelection) {
        throw new Error("Kuota jadwal pilihan sudah penuh");
      }

      // Upsert selection
      const { error: upsertError } = await supabase
        .from("enrollment_exams")
        .upsert({
          enrollment_id: enrollment.id,
          schedule_id: selectedSchedule
        });

      if (upsertError) throw upsertError;

      // Update status to verified or similar if needed
      await supabase.from("enrollments")
        .update({ status: 'submitted' })
        .eq("id", enrollment.id);

      setSuccess(true);
      setCurrentSelection(selectedSchedule);
      
      // Navigate to dashboard or card page after 2 seconds
      setTimeout(() => {
        router.push("/applicant");
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;

  if (!isVerified) {
    return (
      <div className="p-12 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center gap-4 bg-muted/20">
        <MapPin size={48} className="text-muted-foreground opacity-20" />
        <h2 className="text-xl font-bold italic">Pemilihan Jadwal Terkunci</h2>
        <p className="text-muted-foreground max-w-sm">
          Anda baru dapat memilih jadwal ujian setelah dokumen Anda <span className="text-primary font-bold">DIVERIFIKASI</span> oleh staf prodi.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
      {success && <Alert className="bg-green-50 border-green-200 text-green-800"><AlertDescription>Jadwal berhasil dipilih!</AlertDescription></Alert>}

      <div className="grid gap-4">
        {schedules.map((s) => {
          const isFull = s.filled >= s.quota && s.id !== currentSelection;
          const isSelected = selectedSchedule === s.id;

          return (
            <div 
              key={s.id}
              onClick={() => !isFull && setSelectedSchedule(s.id)}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col md:flex-row justify-between items-center gap-4 ${
                isSelected ? 'border-primary bg-primary/5' : 'border-muted hover:border-primary/50'
              } ${isFull ? 'opacity-50 cursor-not-allowed grayscale' : ''}`}
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 font-bold text-lg text-primary">
                  <Calendar size={18} />
                  {new Date(s.exam_date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1"><Clock size={14} /> {s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)} WIB ({s.session_type === 'session_1' ? 'Pagi' : 'Siang'})</div>
                  <div className="flex items-center gap-1"><MapPin size={14} /> {s.room_name}</div>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground">Kuota</p>
                  <p className="text-sm font-bold flex items-center gap-1 justify-end">
                    <Users size={14} /> {s.filled}/{s.quota}
                  </p>
                </div>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-primary bg-primary' : 'border-muted'}`}>
                  {isSelected && <div className="w-2 h-2 bg-white rounded-full"></div>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Button 
        className="w-full h-12 text-lg font-bold" 
        onClick={handleSelect}
        disabled={saving || !selectedSchedule || selectedSchedule === currentSelection}
      >
        {saving ? <Loader2 className="animate-spin" /> : "Konfirmasi Pilihan Jadwal"}
      </Button>
    </div>
  );
}
