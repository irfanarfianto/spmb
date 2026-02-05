import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { StatusTracker } from "@/components/ui-premium/status-tracker";
import { MenuCard } from "@/components/ui-premium/menu-card";
import { User, FileUp, CalendarCheck, CreditCard } from "lucide-react";

export default async function ApplicantDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/auth/login");
  }

  // Fetch enrollment status
  const { data: enrollment } = await supabase
    .from("enrollments")
    .select(`
      id, 
      status, 
      enrollment_number, 
      study_programs(name)
    `)
    .eq("user_id", user?.id)
    .maybeSingle();

  // Fetch documents count
  const { count: docCount } = await supabase
    .from("documents")
    .select("*", { count: 'exact', head: true })
    .eq("enrollment_id", enrollment?.id || "00000000-0000-0000-0000-000000000000");

  // Fetch exam selection
  const { data: examSelection } = await supabase
    .from("enrollment_exams")
    .select("enrollment_id")
    .eq("enrollment_id", enrollment?.id || "00000000-0000-0000-0000-000000000000")
    .maybeSingle();

  const isProfileDone = !!enrollment;
  const isDocsDone = (docCount || 0) > 0;
  const isExamDone = !!examSelection;

  // Handle study_programs type safely
  const sp = enrollment?.study_programs as unknown as { name: string } | { name: string }[] | null;
  const prodiName = Array.isArray(sp) ? sp[0]?.name : sp?.name;

  return (
    <SharedDashboardLayout role="applicant" title="Portal Calon Mahasiswa">
      <div className="max-w-5xl mx-auto">
        {/* Status Header */}
        <StatusTracker 
          status={enrollment?.status || 'pending'}
          enrollmentNumber={enrollment?.enrollment_number || ""}
          studyProgram={prodiName}
        />

        {/* Action Grid */}
        <div className="space-y-6">
          <div className="flex items-center gap-3 mb-2">
             <div className="p-2 bg-emerald-500/10 rounded-xl">
                <CalendarCheck size={24} className="text-emerald-600" />
             </div>
             <div>
                <h2 className="text-xl font-bold tracking-tight">Checklist Pendaftaran</h2>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Lengkapi seluruh tahap di bawah ini</p>
             </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <MenuCard 
              title="Data Diri"
              description={isProfileDone ? "✓ Data Telah Dilengkapi" : "Biodata & Riwayat Pendidikan"}
              icon={User}
              href="/applicant/profile"
              buttonText={isProfileDone ? "Lihat / Ubah Data" : "Lengkapi Sekarang"}
              variant={isProfileDone ? "emerald" : "zinc"}
            />

            <MenuCard 
              title="Unggah Berkas"
              description={isDocsDone ? "✓ Berkas Berhasil Diunggah" : "Ijazah, Transkrip & Foto (JPEG/PDF)"}
              icon={FileUp}
              href="/applicant/documents"
              buttonText={isDocsDone ? "Kelola Dokumen" : "Unggah Sekarang"}
              variant={isDocsDone ? "emerald" : "zinc"}
            />

            <MenuCard 
              title="Jadwal Ujian"
              description={isExamDone ? "✓ Sesi Telah Dipilih" : "Pilih Lokasi & Sesi Ujian"}
              icon={CalendarCheck}
              href="/applicant/schedule"
              buttonText={isExamDone ? "Cek Jadwal" : "Pilih Sekarang"}
              variant={isExamDone ? "emerald" : "zinc"}
            />
          </div>

          {isProfileDone && isDocsDone && isExamDone && (
            <div className="mt-8 animate-in zoom-in-95 duration-500">
               <MenuCard 
                 title="Kartu Pendaftaran"
                 description="Unduh kartu peserta untuk bukti pendaftaran"
                 icon={CreditCard}
                 href="/applicant/card"
                 buttonText="Cetak Kartu Digital"
                 variant="indigo"
               />
            </div>
          )}
        </div>
      </div>
    </SharedDashboardLayout>
  );
}
