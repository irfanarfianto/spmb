"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Award, XCircle } from "lucide-react";
import { sendMockWhatsApp } from "@/lib/notifications/whatsapp";

interface Applicant {
  id: number;
  enrollment_number: string;
  profiles: { full_name: string; whatsapp_number: string };
  study_programs: { name: string } | null;
  admission_results: { status: string } | null;
  enrollment_exams: { score: number }[];
}

export function GraduationClient() {
  const [loading, setLoading] = useState(true);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [processing, setProcessing] = useState<number | null>(null);

  const supabase = createClient();

  const loadApplicants = useCallback(async () => {
    const { data } = await supabase
      .from("enrollments")
      .select(`
        *,
        profiles!inner(full_name, whatsapp_number),
        study_programs(name),
        admission_results(*),
        enrollment_exams!inner(score)
      `)
      .eq("status", "verified") 
      .not("enrollment_exams.score", "is", null)
      .order("created_at", { ascending: false });
    
    if (data) setApplicants(data);
    setLoading(false);
  }, [supabase]);

  useEffect(() => { loadApplicants(); }, [loadApplicants]);

  const handleGraduation = async (enrollmentId: number, status: 'passed' | 'failed', waNumber: string, name: string) => {
    setProcessing(enrollmentId);
    try {
      const { error: resError } = await supabase
        .from("admission_results")
        .upsert({
          enrollment_id: enrollmentId,
          status: status,
          notes: status === 'passed' ? 'Selamat! Anda dinyatakan LULUS.' : 'Maaf, Anda dinyatakan TIDAK LULUS.'
        });

      if (resError) throw resError;

      const message = status === 'passed' 
        ? `SELAMAT! ${name}, Anda dinyatakan LULUS seleksi PMB Pascasarjana. Silakan cek dashboard untuk langkah selanjutnya.`
        : `Mohon Maaf ${name}, Anda dinyatakan BELUM LULUS seleksi kali ini. Mohon tetap semangat!`;
      
      await sendMockWhatsApp(waNumber, message);

      loadApplicants();
    } catch (err) {
      console.error(err);
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div className="bg-card rounded-2xl border shadow-sm overflow-hidden text-sm">
      <div className="p-6 border-b bg-muted/30">
         <h3 className="font-bold">Daftar Hasil Seleksi Akhir</h3>
         <p className="text-xs text-muted-foreground">Menentukan kelulusan pendaftar yang sudah menuntaskan ujian.</p>
      </div>
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead>Nama Pendaftar</TableHead>
            <TableHead>Program Studi</TableHead>
            <TableHead className="text-center">Nilai Ujian</TableHead>
            <TableHead>Status Kelulusan</TableHead>
            <TableHead className="text-right">Keputusan Akhir</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? <TableRow><TableCell colSpan={5} className="text-center py-12"><Loader2 className="animate-spin mx-auto text-emerald-600" /></TableCell></TableRow> : 
           applicants.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center py-20 text-muted-foreground italic">Belum ada peserta yang menyelesaikan ujian.</TableCell></TableRow> :
           applicants.map((a) => (
            <TableRow key={a.id} className="hover:bg-zinc-50/50 transition-colors">
              <TableCell>
                <div className="font-bold">{a.profiles.full_name}</div>
                <div className="text-[10px] font-mono text-muted-foreground">{a.enrollment_number}</div>
              </TableCell>
              <TableCell>{a.study_programs?.name}</TableCell>
              <TableCell className="text-center">
                 <div className="font-black text-emerald-700 bg-emerald-50 w-12 h-8 flex items-center justify-center rounded-lg mx-auto border border-emerald-100">
                    {a.enrollment_exams?.[0]?.score || 0}
                 </div>
              </TableCell>
              <TableCell>
                {a.admission_results ? (
                  <Badge variant={a.admission_results.status === 'passed' ? 'default' : 'destructive'} className={a.admission_results.status === 'passed' ? 'bg-emerald-600' : ''}>
                    {a.admission_results.status === 'passed' ? 'LULUS' : 'TIDAK LULUS'}
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="bg-zinc-100 text-zinc-500">BELUM DIPUTUS</Badge>
                )}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button 
                    size="sm" 
                    className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 font-bold h-9"
                    onClick={() => handleGraduation(a.id, 'passed', a.profiles.whatsapp_number, a.profiles.full_name)}
                    disabled={processing === a.id}
                  >
                    {processing === a.id ? <Loader2 size={14} className="animate-spin" /> : <Award size={14} />}
                    Luluskan
                  </Button>
                  <Button 
                    size="sm" 
                    variant="destructive"
                    className="gap-2 font-bold h-9 bg-red-600 hover:bg-red-700"
                    onClick={() => handleGraduation(a.id, 'failed', a.profiles.whatsapp_number, a.profiles.full_name)}
                    disabled={processing === a.id}
                  >
                    {processing === a.id ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
                    Gugurkan
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
