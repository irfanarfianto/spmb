import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import Link from "next/link";

export default function DepartmentDashboard() {
  return (
    <SharedDashboardLayout role="department" title="Portal Staf Program Studi">
      <div className="grid gap-6 md:grid-cols-3">
        {/* Action Cards */}
        <div className="p-6 bg-emerald-500/10 rounded-xl border border-emerald-500/20 flex flex-col items-start">
          <h3 className="font-bold text-lg mb-2 text-emerald-700 dark:text-emerald-400">Verifikasi Dokumen</h3>
          <p className="text-sm text-muted-foreground mb-4 flex-1">Periksa kelengkapan ijazah, transkrip, dan foto pendaftar.</p>
          <Link href="/department/verification" className="px-4 py-2 bg-emerald-600 text-white rounded-md text-sm font-medium hover:bg-emerald-700 transition-colors">
            Buka Antrean
          </Link>
        </div>
        <div className="p-6 bg-card rounded-xl border shadow-sm flex flex-col items-start">
          <h3 className="font-bold text-lg mb-2">Input Nilai Ujian</h3>
          <p className="text-sm text-muted-foreground mb-4 flex-1">Unggah atau input manual hasil tes akademik dan wawancara.</p>
          <Link href="/department/scores" className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm font-medium hover:bg-secondary/80 transition-colors">
            Kelola Nilai
          </Link>
        </div>
        <div className="p-6 bg-card rounded-xl border shadow-sm flex flex-col items-start">
          <h3 className="font-bold text-lg mb-2">Daftar Kelulusan</h3>
          <p className="text-sm text-muted-foreground mb-4 flex-1">Finalisasi dan umumkan daftar mahasiswa yang diterima.</p>
          <Link href="/department/graduation" className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm font-medium hover:bg-secondary/80 transition-colors">
            Lihat Hasil
          </Link>
        </div>
      </div>
    </SharedDashboardLayout>
  );
}
