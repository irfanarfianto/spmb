"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Loader2, CalendarClock, Save, Calendar as CalendarIcon } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export function RegistrationPeriodConfig() {
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [saving, setSaving] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    async function getSettings() {
      const { data } = await supabase
        .from("settings")
        .select("key, value")
        .in("key", ["registration_start_date", "registration_end_date"]);
      
      const start = data?.find(d => d.key === 'registration_start_date')?.value || "";
      const end = data?.find(d => d.key === 'registration_end_date')?.value || "";

      setStartDate(start);
      setEndDate(end);
      setLoading(false);
    }
    getSettings();
  }, [supabase]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { error } = await supabase.from("settings").upsert([
        { key: "registration_start_date", value: startDate },
        { key: "registration_end_date", value: endDate }
      ]);

      if (error) throw error;
      toast.success("Jadwal pendaftaran berhasil disimpan.");
    } catch (err) {
      console.error(err);
      toast.error("Gagal menyimpan jadwal.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8"><Loader2 className="animate-spin mx-auto" /></div>;

  const isActive = new Date() >= new Date(startDate) && new Date() <= new Date(endDate);

  return (
    <div className="bg-card p-6 rounded-2xl border shadow-sm space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label className="text-lg font-bold flex items-center gap-2">
             <CalendarClock className="text-primary" /> Jadwal Pendaftaran
          </Label>
          <p className="text-sm text-muted-foreground italic">
            Tentukan periode kapan calon mahasiswa bisa mendaftar akun baru.
          </p>
        </div>
        <div>
          {isActive ? (
             <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-200">
               SEDANG DIBUKA
             </span>
          ) : (
             <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold border border-red-200">
               DITUTUP
             </span>
          )}
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
         <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 flex flex-col">
               <Label>Tanggal Buka</Label>
               <Popover>
                 <PopoverTrigger asChild>
                   <Button
                     variant={"outline"}
                     className={cn(
                       "w-full justify-start text-left font-normal",
                       !startDate && "text-muted-foreground"
                     )}
                   >
                     <CalendarIcon className="mr-2 h-4 w-4" />
                     {startDate ? format(new Date(startDate), "PPP") : <span>Pilih Tanggal</span>}
                   </Button>
                 </PopoverTrigger>
                 <PopoverContent className="w-auto p-0">
                   <Calendar
                     mode="single"
                     selected={startDate ? new Date(startDate) : undefined}
                     onSelect={(d) => setStartDate(d ? format(d, "yyyy-MM-dd") : "")}
                     initialFocus
                   />
                 </PopoverContent>
               </Popover>
            </div>
            <div className="space-y-2 flex flex-col">
               <Label>Tanggal Tutup</Label>
               <Popover>
                 <PopoverTrigger asChild>
                   <Button
                     variant={"outline"}
                     className={cn(
                       "w-full justify-start text-left font-normal",
                       !endDate && "text-muted-foreground"
                     )}
                   >
                     <CalendarIcon className="mr-2 h-4 w-4" />
                     {endDate ? format(new Date(endDate), "PPP") : <span>Pilih Tanggal</span>}
                   </Button>
                 </PopoverTrigger>
                 <PopoverContent className="w-auto p-0">
                   <Calendar
                     mode="single"
                     selected={endDate ? new Date(endDate) : undefined}
                     onSelect={(d) => setEndDate(d ? format(d, "yyyy-MM-dd") : "")}
                     initialFocus
                   />
                 </PopoverContent>
               </Popover>
            </div>
         </div>
         <Button type="submit" disabled={saving} className="w-full">
            {saving ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2" size={16} />}
            Simpan Jadwal
         </Button>
      </form>

      <Alert>
         <AlertDescription className="text-xs text-muted-foreground">
           Pendaftaran akan otomatis dibuka pada Tanggal Buka (00:00) dan ditutup pada Tanggal Tutup (23:59).
         </AlertDescription>
      </Alert>
    </div>
  );
}
