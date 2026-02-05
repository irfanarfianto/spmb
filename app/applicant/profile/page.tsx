import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { ProfileForm } from "@/components/applicant/profile-form";
import { UserCircle } from "lucide-react";

export default function ProfilePage() {
  return (
    <SharedDashboardLayout role="applicant" title="Informasi Data Diri">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl p-8 md:p-12 rounded-[2rem] border-2 border-emerald-500/10 shadow-2xl overflow-hidden relative">
          {/* Decorative background */}
          <div className="absolute top-[-10%] right-[-5%] w-[30%] h-[40%] bg-emerald-500/[0.03] rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-600">
                <UserCircle size={32} />
              </div>
              <div>
                <h2 className="text-2xl font-black uppercase tracking-tight">Profil Mahasiswa</h2>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Lengkapi biodata akademik Anda</p>
              </div>
            </div>

            <p className="text-sm text-muted-foreground mb-10 font-medium leading-relaxed max-w-2xl">
              Pastikan seluruh data yang Anda masukkan sesuai dengan dokumen resmi (Ijazah/KTP). Data ini akan digunakan untuk proses verifikasi dan pencetakan kartu ujian.
            </p>
            
            <ProfileForm />
          </div>
        </div>
      </div>
    </SharedDashboardLayout>
  );
}
