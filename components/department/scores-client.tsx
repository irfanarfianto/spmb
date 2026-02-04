"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Download, Upload, CheckCircle2, Search } from "lucide-react";
import * as XLSX from "xlsx";

interface ScoreApplicant {
  id: number;
  enrollment_number: string;
  status: string;
  profiles: { full_name: string } | null;
  study_programs: { name: string } | null;
  enrollment_exams: { id: number; score: number }[];
}

export function ScoresClient() {
  const [loading, setLoading] = useState(true);
  const [applicants, setApplicants] = useState<ScoreApplicant[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [uploading, setUploading] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [success, setSuccess] = useState(false);

  const supabase = createClient();

  const loadApplicants = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("enrollments")
      .select(`
        id,
        enrollment_number,
        status,
        profiles!inner(full_name),
        study_programs(name),
        enrollment_exams(id, score)
      `)
      .order("created_at", { ascending: false });
    
    if (data) setApplicants(data as unknown as ScoreApplicant[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => { loadApplicants(); }, [loadApplicants]);

  const handleManualScoreUpdate = async (enrollmentId: number, score: string) => {
    const numericScore = parseFloat(score);
    if (isNaN(numericScore) || numericScore < 0 || numericScore > 100) return;

    setUpdatingId(enrollmentId);
    try {
      const { data: exam } = await supabase
        .from("enrollment_exams")
        .select("id")
        .eq("enrollment_id", enrollmentId)
        .single();

      if (exam) {
        await supabase.from("enrollment_exams").update({ score: numericScore }).eq("id", exam.id);
      } else {
        await supabase.from("enrollment_exams").insert({ enrollment_id: enrollmentId, score: numericScore });
      }
      
      setApplicants(prev => prev.map(a => 
        a.id === enrollmentId 
          ? { ...a, enrollment_exams: [{ ...a.enrollment_exams?.[0], score: numericScore }] } 
          : a
      ));
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDownloadTemplate = () => {
    const data = applicants.map(a => ({
      ID: a.id,
      "No. Pendaftaran": a.enrollment_number,
      Nama: a.profiles?.full_name || "Tanpa Nama",
      Prodi: a.study_programs?.name || "Tanpa Prodi",
      Nilai: a.enrollment_exams?.[0]?.score || 0
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Nilai Ujian");
    XLSX.writeFile(wb, `Template_Nilai_PMB_${new Date().getFullYear()}.xlsx`);
  };

  const handleUploadScores = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: "binary" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        interface ExcelRow {
          ID: number;
          Nilai: string | number;
        }
        const data = XLSX.utils.sheet_to_json(ws) as ExcelRow[];

        for (const row of data) {
          if (row.ID && row.Nilai !== undefined) {
             const score = typeof row.Nilai === 'string' ? parseFloat(row.Nilai) : row.Nilai;
             const { data: exam } = await supabase.from("enrollment_exams").select("id").eq("enrollment_id", row.ID).single();
             if (exam) {
               await supabase.from("enrollment_exams").update({ score }).eq("id", exam.id);
             } else {
               await supabase.from("enrollment_exams").insert({ enrollment_id: row.ID, score });
             }
          }
        }

        setSuccess(true);
        loadApplicants();
        setTimeout(() => setSuccess(false), 3000);
      } catch (err) {
        console.error(err);
      } finally {
        setUploading(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  const filteredApplicants = applicants.filter(a => 
    a.profiles?.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.enrollment_number.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 bg-card p-6 rounded-2xl border shadow-sm space-y-4">
           <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <span className="w-2 h-6 bg-emerald-600 rounded-full" /> Kelola Peserta
              </h2>
              <Badge variant="outline">{filteredApplicants.length} Pendaftar Ditemukan</Badge>
           </div>
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <input 
                placeholder="Cari Nama atau No. Pendaftaran..." 
                className="flex h-12 w-full rounded-xl border border-input bg-muted/30 pl-10 pr-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
           </div>
        </div>

        <div className="lg:w-96 bg-card p-6 rounded-2xl border shadow-sm space-y-4">
           <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground text-center">Aksi Massal (Excel)</h2>
           <div className="grid grid-cols-1 gap-2">
              <Button variant="outline" onClick={handleDownloadTemplate} className="justify-start gap-3 h-11 border-dashed hover:bg-emerald-50 hover:text-emerald-700">
                <Download size={18} className="text-emerald-600" /> Unduh Template Nilai
              </Button>
              <div className="relative">
                <input 
                  type="file" 
                  accept=".xlsx, .xls" 
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" 
                  onChange={handleUploadScores}
                  disabled={uploading}
                />
                <Button variant="secondary" disabled={uploading} className="w-full justify-start gap-3 h-11">
                  {uploading ? <Loader2 className="animate-spin" size={18} /> : <Upload size={18} className="text-emerald-600" />}
                  Unggah File Nilai
                </Button>
              </div>
           </div>
        </div>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center gap-3 animate-in zoom-in-95">
          <CheckCircle2 size={20} />
          <span className="font-bold">Database berhasil diperbarui dari file Excel!</span>
        </div>
      )}

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-[180px]">No. Pendaftaran</TableHead>
              <TableHead>Nama Pendaftar</TableHead>
              <TableHead>Program Studi</TableHead>
              <TableHead className="w-[120px] text-center">Status Berkas</TableHead>
              <TableHead className="w-[150px] text-right">Nilai (0-100)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-20"><Loader2 className="animate-spin mx-auto text-emerald-600" size={32} /></TableCell></TableRow>
            ) : filteredApplicants.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-20 text-muted-foreground italic">Pendaftar tidak ditemukan.</TableCell></TableRow>
            ) : (
              filteredApplicants.map((a) => (
                <TableRow key={a.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="font-mono font-bold text-emerald-700">{a.enrollment_number}</TableCell>
                  <TableCell className="font-semibold">{a.profiles?.full_name}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{a.study_programs?.name}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant={a.status === 'verified' ? 'default' : 'secondary'} className="capitalize text-[10px]">
                      {a.status === 'verified' ? 'Terverifikasi' : 'Proses'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      {updatingId === a.id && <Loader2 size={14} className="animate-spin text-emerald-600" />}
                      <input 
                        type="number" 
                        min="0" 
                        max="100"
                        defaultValue={a.enrollment_exams?.[0]?.score || ""}
                        onBlur={(e) => handleManualScoreUpdate(a.id, e.target.value)}
                        className="w-20 h-10 border-2 rounded-lg text-center font-black text-emerald-700 focus:border-emerald-600 outline-none transition-all disabled:opacity-50"
                        disabled={updatingId === a.id}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
