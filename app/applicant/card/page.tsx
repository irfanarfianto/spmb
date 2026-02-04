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
    .single();

  const { data: examSelection } = await supabase
    .from("enrollment_exams")
    .select("*, exam_schedules(*)")
    .eq("enrollment_id", enrollment?.id || "00000000-0000-0000-0000-000000000000")
    .maybeSingle();

  // Fetch all documents for this enrollment to find the LATEST photo
  const { data: allDocs } = await supabase
    .from("documents")
    .select("document_type, file_url, created_at")
    .eq("enrollment_id", enrollment?.id || "00000000-0000-0000-0000-000000000000")
    .order("created_at", { ascending: false });

  // Get the most recent photo upload
  const photoDoc = allDocs?.find(d => d.document_type === 'photo');
  let photoUrl = null;

  if (photoDoc) {
     const { data: { publicUrl } } = supabase.storage
       .from("photos")
       .getPublicUrl(photoDoc.file_url);
     photoUrl = publicUrl;
  }

  // Debugging log (visible in server logs)
  console.log("Exam Card Data Check:", {
    userId: user.id,
    enrollmentId: enrollment?.id,
    totalDocs: allDocs?.length,
    photoFound: !!photoDoc,
    photoUrl: photoUrl,
    photoFileName: photoDoc?.file_url
  });

  if (!enrollment || !examSelection) {
    return (
      <SharedDashboardLayout role="applicant" title="Kartu Ujian">
        <div className="p-12 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center gap-4">
          <Calendar size={48} className="text-muted-foreground" />
          <h2 className="text-xl font-bold italic">Kartu ujian belum tersedia.</h2>
          <p className="text-muted-foreground max-w-sm">
            Silakan lengkapi profil dan pilih jadwal ujian terlebih dahulu untuk mencetak kartu.
          </p>
        </div>
      </SharedDashboardLayout>
    );
  }

  const schedule = examSelection.exam_schedules;

  return (
    <SharedDashboardLayout role="applicant" title="Kartu Ujian">
      <div className="max-w-3xl mx-auto space-y-6 print:m-0 print:p-0">
        <div className="bg-card border shadow-lg rounded-3xl overflow-hidden print:shadow-none print:border-2">
          {/* Header Kartu */}
          <div className="bg-primary p-8 text-primary-foreground flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-black tracking-tighter">PMB PASCASARJANA 2026</h2>
              <p className="opacity-80 font-medium">KARTU PESERTA UJIAN SELEKSI</p>
            </div>
            <Printer className="opacity-20 hidden md:block" size={48} />
          </div>

          <div className="p-8 grid md:grid-cols-3 gap-8">
            {/* Foto Placeholder */}
            <div className="flex flex-col gap-4">
              <div className="aspect-[3/4] bg-muted rounded-xl border-2 border-white shadow-md flex items-center justify-center overflow-hidden relative">
                 {photoUrl ? (
                   <Image src={photoUrl} alt="Pas Foto" className="w-full h-full object-cover" />
                 ) : (
                   <User size={64} className="text-muted-foreground/30" />
                 )}
              </div>
              <div className="text-center">
                <p className="text-[10px] font-bold text-muted-foreground uppercase leading-none">No. Pendaftaran</p>
                <p className="font-mono font-black text-lg">{enrollment.enrollment_number}</p>
              </div>
            </div>

            {/* Data Peserta */}
            <div className="md:col-span-2 space-y-6">
              <div className="grid gap-4">
                <div className="flex gap-4">
                  <div className="p-2 bg-primary/5 rounded-lg h-fit"><User size={20} className="text-primary" /></div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Nama Lengkap</p>
                    <p className="font-bold text-xl">{profile.full_name}</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="p-2 bg-primary/5 rounded-lg h-fit"><BookOpen size={20} className="text-primary" /></div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Program Pilihan</p>
                    <p className="font-bold">{enrollment.study_programs?.name}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-2 p-4 bg-muted/30 rounded-2xl border border-dashed">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                      <Calendar size={12} /> Tanggal
                    </p>
                    <p className="font-bold text-sm">
                      {new Date(schedule.exam_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                      <Clock size={12} /> Waktu
                    </p>
                    <p className="font-bold text-sm">{schedule.start_time.slice(0, 5)} WIB</p>
                  </div>
                  <div className="col-span-2 pt-2 border-t border-muted">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                      <MapPin size={12} /> Lokasi/Ruang
                    </p>
                    <p className="font-bold text-sm tracking-tight">{schedule.room} - {schedule.session_name}</p>
                  </div>
                </div>
              </div>

              {/* Tanda Tangan Virtual / Footer */}
              <div className="pt-4 flex justify-between items-end border-t border-muted/50">
                 <div className="text-[9px] text-muted-foreground leading-tight italic max-w-[150px]">
                   *Harap membawa kartu ini dan dokumen asli saat pelaksanaan ujian.
                 </div>
                  <div className="bg-foreground text-background px-4 py-2 rounded-lg font-black text-xs tracking-widest uppercase">
                    Terverifikasi Sistem
                  </div>
              </div>
            </div>
          </div>
        </div>

        <PrintButton />
      </div>
    </SharedDashboardLayout>
  );
}
