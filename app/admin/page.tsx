import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { createClient } from "@/lib/supabase/server";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, BookOpen, CheckCircle, GraduationCap } from "lucide-react";
import { StatsCard } from "@/components/ui-premium/stats-card";

export default async function AdminDashboard() {
  const supabase = await createClient();

  // 1. Fetch All Data needed
  const { data: enrollments } = await supabase
    .from("enrollments")
    .select(`
      id, 
      status, 
      program_id,
      admission_results(status)
    `);

  const { data: programs } = await supabase
    .from("study_programs")
    .select("id, name");

  // 2. Calculate Statistics
  const totalApplicants = enrollments?.length || 0;
  const verifiedApplicants = enrollments?.filter(e => e.status === 'verified').length || 0;
  const passedApplicants = enrollments?.filter(e => {
    const results = e.admission_results as unknown as { status: string } | { status: string }[] | null;
    const status = Array.isArray(results) ? results[0]?.status : (results as { status: string } | null)?.status;
    return status === 'passed';
  }).length || 0;
  const totalProdi = programs?.length || 0;

  // 3. Calculate Stats per Prodi
  const prodiStats = programs?.map(prog => {
    const prodiEnrollments = enrollments?.filter(e => e.program_id === prog.id) || [];
    const total = prodiEnrollments.length;
    const verified = prodiEnrollments.filter(e => e.status === 'verified').length;
    
    // Fix: Handle admission_results potentially being an array or object
    const passed = prodiEnrollments.filter(e => {
        const results = e.admission_results as unknown as { status: string } | { status: string }[] | null;
        const status = Array.isArray(results) ? results[0]?.status : results?.status;
        return status === 'passed';
    }).length;

    return {
      name: prog.name,
      total,
      verified,
      passed
    };
  }) || [];

  return (
    <SharedDashboardLayout role="admin" title="Admin Control Center">
      {/* Top Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatsCard 
          title="Total Pendaftar"
          value={totalApplicants}
          description="SEMUA STATUS"
          icon={Users}
          variant="zinc"
        />
        <StatsCard 
          title="Terverifikasi"
          value={verifiedApplicants}
          description="DOKUMEN LENGKAP"
          icon={CheckCircle}
          variant="emerald"
        />
        <StatsCard 
          title="Diterima / Lulus"
          value={passedApplicants}
          description="MAHASISWA BARU"
          icon={GraduationCap}
          variant="indigo"
        />
        <StatsCard 
          title="Program Studi"
          value={totalProdi}
          description="AKTIF MENERIMA"
          icon={BookOpen}
          variant="amber"
        />
      </div>

      {/* Recap Table per Prodi */}
      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <div className="p-6 border-b bg-muted/30 flex items-center justify-between">
           <div>
              <h3 className="font-bold flex items-center gap-2">
                 <div className="w-1.5 h-6 bg-emerald-600 rounded-full" />
                 Rekapitulasi Pendaftar
              </h3>
              <p className="text-xs text-muted-foreground font-medium">Statistik pendaftar berdasarkan Program Studi.</p>
           </div>
        </div>
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="font-bold uppercase text-[10px] tracking-widest pl-6">Program Studi</TableHead>
              <TableHead className="text-center font-bold uppercase text-[10px] tracking-widest">Total</TableHead>
              <TableHead className="text-center font-bold uppercase text-[10px] tracking-widest">Terverifikasi</TableHead>
              <TableHead className="text-center font-bold uppercase text-[10px] tracking-widest">Lulus</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {prodiStats.length === 0 ? (
              <TableRow>
                 <TableCell colSpan={4} className="text-center py-20 text-muted-foreground italic font-medium">Belum ada data program studi.</TableCell>
              </TableRow>
            ) : (
              prodiStats.map((stat) => (
                <TableRow key={stat.name} className="hover:bg-muted/50 transition-colors">
                  <TableCell className="font-bold text-foreground/80 pl-6 leading-tight max-w-[300px] py-4">{stat.name}</TableCell>
                  <TableCell className="text-center">
                    <span className="inline-flex items-center justify-center h-8 w-12 rounded-xl bg-muted font-mono text-xs font-bold ring-1 ring-border">
                      {stat.total}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="inline-flex items-center justify-center h-8 w-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-bold border-2 border-emerald-500/20">
                      {stat.verified}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="inline-flex items-center justify-center h-8 w-12 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-mono text-xs font-bold border-2 border-indigo-500/20">
                      {stat.passed}
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </SharedDashboardLayout>
  );
}
