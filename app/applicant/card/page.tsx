import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Printer, Calendar, User, BookOpen, MapPin, Clock } from "lucide-react";
import { PrintButton } from "@/components/applicant/print-button";
import Image from "next/image";

export default async function ExamCardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  // Fetch full data for exam card
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("*, study_programs(name)")
    .eq("user_id", user.id)
    .maybeSingle();

  const { data: examSelection } = await supabase
    .from("enrollment_exams")
    .select("*, exam_schedules(*)")
    .eq("enrollment_id", enrollment?.id || "00000000-0000-0000-0000-000000000000")
    .maybeSingle();

  // Fetch latest photo
  const { data: photoDoc } = await supabase
    .from("documents")
    .select("file_url")
    .eq("enrollment_id", enrollment?.id || "00000000-0000-0000-0000-000000000000")
    .eq("document_type", "photo")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  let photoUrl = null;
  if (photoDoc) {
     const { data: { publicUrl } } = supabase.storage
       .from("photos")
       .getPublicUrl(photoDoc.file_url);
     photoUrl = publicUrl;
  }

  if (!enrollment || !examSelection) {
    return (
      <SharedDashboardLayout role="applicant" title="Kartu Ujian">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl p-16 rounded-[2rem] border-2 border-dashed border-zinc-200 dark:border-white/10 flex flex-col items-center justify-center text-center gap-6">
            <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center text-emerald-600">
               <Calendar size={40} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-black uppercase tracking-tight">Kartu Belum Tersedia</h2>
              <p className="text-sm text-muted-foreground max-w-sm font-medium leading-relaxed">
                Kartu pendaftaran digital Anda akan digenerate otomatis setelah Anda <span className="text-emerald-600 font-bold">melengkapi profil</span>, <span className="text-emerald-600 font-bold">mengunggah berkas</span>, dan <span className="text-emerald-600 font-bold">memilih jadwal ujian</span>.
              </p>
            </div>
          </div>
        </div>
      </SharedDashboardLayout>
    );
  }

  const schedule = examSelection.exam_schedules;

  return (
    <SharedDashboardLayout role="applicant" title="Kartu Ujian">
      <div className="max-w-4xl mx-auto space-y-8 print:m-0 print:p-0">
        {/* Main Card Container */}
        <div className="bg-white text-black shadow-2xl rounded-[1rem] p-8 md:p-12 print:shadow-none print:p-4 print:rounded-none relative overflow-hidden min-h-[700px] border border-zinc-200 print:border-none">
          
          {/* Watermark Logo */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
             <Image src="/Logo-UIN.png" alt="Watermark" width={500} height={500} className="grayscale" />
          </div>

          {/* Header Section */}
          <div className="flex flex-col items-center gap-6 relative z-10 w-full mb-8">
            <div className="flex justify-between items-center w-full px-4">
               <Image src="/Logo-UIN.png" alt="Logo Left" width={80} height={80} className="object-contain" />
               <div className="text-center">
                  <h1 className="text-xl font-black uppercase tracking-[0.1em] leading-tight">PMB PASCASARJANA 2026</h1>
                  <h2 className="text-lg font-bold text-zinc-600 uppercase tracking-tighter">Kartu Peserta Ujian Seleksi</h2>
               </div>
               <div className="flex items-center gap-2">
                  <div className="w-16 h-16 border-2 border-emerald-600 rounded-lg flex flex-col items-center justify-center -rotate-12 bg-emerald-50/50">
                    <span className="text-[8px] font-black leading-none text-emerald-800">UIN</span>
                    <span className="text-[12px] font-black text-emerald-600">GUSDUR</span>
                  </div>
               </div>
            </div>
            
            <div className="w-full border-b-[3px] border-zinc-200 border-dashed my-2" />
          </div>

          <div className="grid md:grid-cols-12 gap-8 relative z-10 p-4">
            {/* Foto Section */}
            <div className="md:col-span-4 flex flex-col gap-4">
              <div className="aspect-[3/4] bg-zinc-100 rounded-lg border-2 border-zinc-200 shadow-sm flex items-center justify-center overflow-hidden relative group p-1 ring-4 ring-white">
                 <div className="w-full h-full relative rounded shadow-inner">
                    {photoUrl ? (
                      <Image src={photoUrl} alt="Pas Foto" fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full bg-zinc-200 flex items-center justify-center text-zinc-400">
                         <User size={80} />
                      </div>
                    )}
                 </div>
              </div>
              <div className="flex flex-col items-center bg-zinc-50 p-3 border rounded-lg">
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Status Dokumen</p>
                <div className="flex items-center gap-2 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[9px] font-black uppercase">
                   Authorized Digital Seal
                </div>
              </div>
            </div>

            {/* Content Section (Tabular Style) */}
            <div className="md:col-span-8 flex flex-col pt-2">
              <div className="space-y-4">
                <div className="grid grid-cols-[160px_20px_1fr] items-baseline">
                   <p className="font-bold text-sm uppercase tracking-wide text-zinc-600">Nomor Pendaftaran</p>
                   <p className="font-bold">:</p>
                   <p className="text-2xl font-black font-mono tracking-tight text-emerald-700">{enrollment.enrollment_number}</p>
                </div>
                <div className="grid grid-cols-[160px_20px_1fr] items-baseline">
                   <p className="font-bold text-sm uppercase tracking-wide text-zinc-600">Nama Lengkap</p>
                   <p className="font-bold">:</p>
                   <p className="text-xl font-black uppercase">{profile.full_name}</p>
                </div>
                <div className="grid grid-cols-[160px_20px_1fr] items-baseline">
                   <p className="font-bold text-sm uppercase tracking-wide text-zinc-600">Email Utama</p>
                   <p className="font-bold">:</p>
                   <p className="text-sm font-medium font-mono text-zinc-500">{user.email}</p>
                </div>
              </div>

              <div className="w-full border-b-2 border-zinc-200 border-dashed my-8" />

              <div className="space-y-6">
                <h3 className="text-lg font-black uppercase tracking-tight text-zinc-800 flex items-center gap-2">
                   Informasi Seleksi
                </h3>
                
                <div className="space-y-3">
                  <div className="grid grid-cols-[160px_20px_1fr] items-baseline">
                    <p className="font-bold text-sm uppercase text-zinc-600">Program Studi</p>
                    <p className="font-bold">:</p>
                    <p className="font-black text-lg">{enrollment.study_programs?.name}</p>
                  </div>
                  <div className="grid grid-cols-[160px_20px_1fr] items-baseline">
                    <p className="font-bold text-sm uppercase text-zinc-600">Lokasi / Ruang</p>
                    <p className="font-bold">:</p>
                    <p className="font-bold">{schedule.room_name}</p>
                  </div>
                  <div className="grid grid-cols-[160px_20px_1fr] items-baseline">
                    <p className="font-bold text-sm uppercase text-zinc-600">Sesi Ujian</p>
                    <p className="font-bold">:</p>
                    <p className="font-bold">{schedule.session_type === 'session_1' ? 'Sesi 1 (Pagi)' : 'Sesi 2 (Siang)'}</p>
                  </div>
                  <div className="grid grid-cols-[160px_20px_1fr] items-baseline">
                    <p className="font-bold text-sm uppercase text-zinc-600">Waktu Pelaksanaan</p>
                    <p className="font-bold">:</p>
                    <div className="flex flex-col">
                       <p className="font-black text-emerald-700">
                          {new Date(schedule.exam_date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                       </p>
                       <p className="font-bold text-sm text-zinc-600">
                          Pukul {schedule.start_time.slice(0, 5)} - {schedule.end_time.slice(0, 5)} WIB
                       </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Security Footer */}
              <div className="mt-auto pt-10 flex flex-col gap-4 text-center items-center">
                 <div className="w-full border-t border-zinc-200 pt-6 flex justify-between items-end border-dashed">
                    <p className="text-[10px] text-zinc-400 font-medium italic text-left max-w-[250px]">
                      * Harap membawa kartu ini dan identitas asli (KTP/SIM) saat pelaksanaan ujian seleksi di lokasi yang telah ditetapkan.
                    </p>
                    <div className="text-right">
                       <p className="text-[10px] font-black uppercase text-zinc-500 mb-2">Terbit Sistem Secara Digital</p>
                       <div className="px-5 py-2 bg-zinc-900 text-white rounded font-mono text-xs font-black select-none">
                          SECURE_UUID_{enrollment.enrollment_number.slice(-4)}
                       </div>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <PrintButton />
          <p className="text-[10px] text-center text-muted-foreground font-medium italic">
            * Klik tombol di atas untuk mencetak atau menyimpan sebagai PDF. Sesuaikan pengaturan printer ke "Potrait" dan "A4".
          </p>
        </div>
      </div>
    </SharedDashboardLayout>
  );
}

