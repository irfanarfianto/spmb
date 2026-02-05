import { cn } from "@/lib/utils";
import { ShieldCheck, Calendar, Clock, type LucideIcon } from "lucide-react";

interface StatusTrackerProps {
  status: string;
  enrollmentNumber: string;
  studyProgram?: string;
  examDate?: string;
}

export function StatusTracker({
  status,
  enrollmentNumber,
  studyProgram,
  examDate
}: StatusTrackerProps) {
  const statusConfig: Record<string, { label: string; color: string; icon: LucideIcon }> = {
    pending: { label: "Berkas Belum Lengkap", color: "bg-amber-500", icon: Clock },
    submitted: { label: "Data Terkirim", color: "bg-blue-500", icon: ShieldCheck },
    verified: { label: "Terverifikasi", color: "bg-emerald-500", icon: ShieldCheck },
    passed: { label: "Lulus Seleksi", color: "bg-emerald-600", icon: ShieldCheck },
    failed: { label: "Tidak Lulus", color: "bg-red-500", icon: ShieldCheck },
  };

  const currentStatus = statusConfig[status] || { label: "Status Tidak Diketahui", color: "bg-zinc-500", icon: Clock };
  const StatusIcon = currentStatus.icon;

  return (
    <div className="relative overflow-hidden bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-2 border-emerald-500/10 rounded-[2rem] shadow-2xl p-8 mb-8">
      {/* Background Decorative Element */}
      <div className="absolute top-[-20%] right-[-10%] w-[40%] h-[150%] bg-emerald-500/[0.03] dark:bg-emerald-500/[0.05] rounded-full blur-3xl pointer-events-none" />
      
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
        <div className="space-y-4">
          <div className="space-y-1">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/80">Status Pendaftaran</h4>
            <div className="flex items-center gap-3">
              <div className={cn("px-4 py-1.5 rounded-full text-white text-xs font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-emerald-500/10", currentStatus.color)}>
                <StatusIcon size={14} />
                {currentStatus.label}
              </div>
              {status === 'verified' && (
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                  <div className="w-1 h-1 rounded-full bg-emerald-500" /> Dokumen Valid
                </span>
              )}
            </div>
          </div>
          
          <div className="space-y-1">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/80">Program Studi Pilihan</h4>
            <p className="text-xl font-bold tracking-tight text-foreground leading-tight">
              {studyProgram || "Belum Memilih Program Studi"}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-6 w-full md:w-auto">
          <div className="text-right space-y-1 bg-zinc-100/50 dark:bg-white/5 p-4 rounded-2xl border border-black/5 dark:border-white/5 w-full md:w-auto">
            <p className="text-[10px] font-black tracking-[0.2em] text-muted-foreground uppercase">No. Pendaftaran</p>
            <p className="text-2xl font-black font-mono tracking-tighter text-emerald-700 dark:text-emerald-400">
              {enrollmentNumber || "PENDING_SYS"}
            </p>
          </div>
          
          {examDate && (
             <div className="flex items-center gap-3 text-sm font-bold text-muted-foreground">
               <Calendar size={18} className="text-emerald-500" />
               <span>Ujian: {examDate}</span>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
