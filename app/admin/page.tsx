import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { createClient } from "@/lib/supabase/server";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, BookOpen, CheckCircle, GraduationCap } from "lucide-react";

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
    const results = e.admission_results as any;
    const status = Array.isArray(results) ? results[0]?.status : results?.status;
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
        const results = e.admission_results as any;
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
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pendaftar</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalApplicants}</div>
            <p className="text-xs text-muted-foreground">Semua status</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Terverifikasi</CardTitle>
            <CheckCircle className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{verifiedApplicants}</div>
            <p className="text-xs text-muted-foreground">Dokumen lengkap</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Diterima / Lulus</CardTitle>
            <GraduationCap className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{passedApplicants}</div>
            <p className="text-xs text-muted-foreground">Mahasiswa baru</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Program Studi</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProdi}</div>
            <p className="text-xs text-muted-foreground">Aktif menerima</p>
          </CardContent>
        </Card>
      </div>

      {/* Recap Table per Prodi */}
      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <div className="p-6 border-b bg-muted/30">
           <h3 className="font-bold">Rekapitulasi Pendaftar</h3>
           <p className="text-xs text-muted-foreground">Statistik pendaftar berdasarkan Program Studi.</p>
        </div>
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Program Studi</TableHead>
              <TableHead className="text-center">Total Pendaftar</TableHead>
              <TableHead className="text-center">Terverifikasi</TableHead>
              <TableHead className="text-center">Dinyatakan Lulus</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {prodiStats.length === 0 ? (
              <TableRow>
                 <TableCell colSpan={4} className="text-center py-12 text-muted-foreground italic">Belum ada data program studi.</TableCell>
              </TableRow>
            ) : (
              prodiStats.map((stat) => (
                <TableRow key={stat.name} className="hover:bg-muted/50">
                  <TableCell className="font-semibold">{stat.name}</TableCell>
                  <TableCell className="text-center">
                    <span className="inline-flex items-center justify-center px-2 py-1 rounded-md bg-zinc-100 font-mono text-xs w-8">
                      {stat.total}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="inline-flex items-center justify-center px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 font-mono text-xs w-8 font-bold border border-emerald-100">
                      {stat.verified}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="inline-flex items-center justify-center px-2 py-1 rounded-md bg-primary/10 text-primary font-mono text-xs w-8 font-bold border border-primary/20">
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
