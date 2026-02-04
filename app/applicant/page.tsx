import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function ApplicantDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/auth/login");
  }

  // Fetch enrollment status
  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("id, status, enrollment_number, study_programs(name)")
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

  return (
    <SharedDashboardLayout role="applicant" title="Portal Calon Mahasiswa">
      <div className="max-w-4xl mx-auto flex flex-col gap-8">
        {/* Status Tracker */}
        <div className="p-6 bg-card rounded-xl border shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground underline">Status Saat Ini</p>
            <h3 className="text-2xl font-bold capitalize text-primary">
              {enrollment?.status === 'submitted' ? 'Data Terkirim' :
               enrollment?.status === 'verified' ? 'Terverifikasi' :
               enrollment?.status === 'passed' ? 'Lulus Seleksi' :
               enrollment?.status === 'failed' ? 'Tidak Lulus' :
               "Profil Belum Lengkap"}
            </h3>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground italic">No. Pendaftaran</p>
            <p className="font-mono font-bold">{enrollment?.enrollment_number || "BELUM_DIBUAT"}</p>
          </div>
        </div>

        {/* Steps Card */}
        <div className="grid gap-4">
          <h2 className="text-xl font-bold">Checklist Pendaftaran</h2>
          <div className="space-y-3">
            {[
              { label: "Informasi Data Diri", completed: !!enrollment },
              { label: "Unggah Dokumen & Foto", completed: (docCount || 0) > 0 },
              { label: "Pemilihan Jadwal Ujian", completed: !!examSelection },
            ].map((step) => (
              <div key={step.label} className="p-4 rounded-lg border bg-background flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step.completed ? 'bg-green-500 text-white' : 'bg-muted'}`}>
                    {step.completed ? '✓' : ''}
                  </div>
                  <span className={step.completed ? 'line-through text-muted-foreground' : ''}>{step.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SharedDashboardLayout>
  );
}
