"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, CheckCircle, XCircle, Eye, MessageSquare } from "lucide-react";
import { sendMockWhatsApp } from "@/lib/notifications/whatsapp";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import Link from "next/link";

interface Document {
  id: number;
  document_type: string;
  file_url: string;
  enrollment_id: string; // usually UUID
}

interface VerificationApplicant {
  id: number;
  status: string;
  profiles: { full_name: string; whatsapp_number: string };
  study_programs: { name: string } | null;
  documents: Document[];
}

export function VerificationClient() {
  const [loading, setLoading] = useState(true);
  const [applicants, setApplicants] = useState<VerificationApplicant[]>([]);
  const [verifying, setVerifying] = useState<number | null>(null);
  const [selectedApplicant, setSelectedApplicant] = useState<VerificationApplicant | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const supabase = createClient();

  const loadApplicants = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Fetch Enrollments
      const { data: enrollments, error: enrollError } = await supabase
        .from("enrollments")
        .select("*")
        .order("created_at", { ascending: false });

      if (enrollError) throw enrollError;

      if (!enrollments || enrollments.length === 0) {
        setApplicants([]);
        setLoading(false);
        return;
      }

      // 2. Extract IDs for batch fetching
      const userIds = enrollments.map(e => e.user_id);
      const programIds = enrollments.map(e => e.program_id).filter(Boolean);
      const enrollmentIds = enrollments.map(e => e.id);

      // 3. Fetch Related Data in Parallel
      const [profilesRes, programsRes, docsRes] = await Promise.all([
        supabase.from("profiles").select("id, full_name, whatsapp_number").in("id", userIds),
        supabase.from("study_programs").select("id, name").in("id", programIds as number[]),
        supabase.from("documents").select("*").in("enrollment_id", enrollmentIds)
      ]);

      // 4. Combine Data
      const combinedPromises = enrollments.map(async (enrollment) => {
        const profile = profilesRes.data?.find(p => p.id === enrollment.user_id);
        const program = programsRes.data?.find(p => p.id === enrollment.program_id);
        const rawDocs = docsRes.data?.filter(d => d.enrollment_id === enrollment.id) || [];

        // Filter: Keep only the latest document for each document_type
        const uniqueDocsMap = new Map();
        rawDocs.forEach(doc => {
          const existing = uniqueDocsMap.get(doc.document_type);
          if (!existing || doc.id > existing.id) {
            uniqueDocsMap.set(doc.document_type, doc);
          }
        });
        
        const uniqueDocs = Array.from(uniqueDocsMap.values());

        // Process URLs for documents (Signed URL for private buckets, Public URL for public buckets)
        const docs = await Promise.all(uniqueDocs.map(async (doc: Document) => {
           const isPhoto = ['foto', 'photo', 'picture', 'image'].some(k => doc.document_type.toLowerCase().includes(k));
           const bucket = isPhoto ? 'photos' : 'documents';
           
           if (bucket === 'photos') {
             const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(doc.file_url);
             return { ...doc, file_url: publicUrl };
           } else {
             // For private buckets (documents), use Signed URL
             const { data } = await supabase.storage.from(bucket).createSignedUrl(doc.file_url, 3600); // 1 hour expiry
             return { ...doc, file_url: data?.signedUrl || doc.file_url };
           }
        }));

        return {
          ...enrollment,
          profiles: profile || { full_name: "Unknown", whatsapp_number: "" },
          study_programs: program || null,
          documents: docs
        };
      });

      const combined = await Promise.all(combinedPromises);

      setApplicants(combined as unknown as VerificationApplicant[]);
    } catch (err) {
      console.error("Error loading verification data:", err);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => { loadApplicants(); }, [loadApplicants]);

  const handleVerify = async (id: number, status: string, waNumber: string, name: string) => {
    setVerifying(id);
    try {
      const { error } = await supabase.from("enrollments").update({ status }).eq("id", id);
      if (error) throw error;
      
      if (status === 'rejected') {
        const message = `Halo ${name}, berkas pendaftaran Anda perlu diperbaiki. Silakan cek dashboard PMB Anda.`;
        await sendMockWhatsApp(waNumber, message);
        toast.success(`Berkas milik ${name} berhasil DITOLAK.`);
      } else {
        const message = `Halo ${name}, berkas pendaftaran Anda telah TERVERIFIKASI. Silakan lanjut memilih jadwal ujian.`;
        await sendMockWhatsApp(waNumber, message);
        toast.success(`Berkas milik ${name} berhasil DIVERIFIKASI.`);
      }

      loadApplicants();
    } catch (err) {
      console.error(err);
      toast.error("Gagal memproses verifikasi. Silakan coba lagi.");
    } finally {
      setVerifying(null);
    }
  };

  return (
    <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead>Nama Pendaftar</TableHead>
            <TableHead>Program Studi</TableHead>
            <TableHead>Dokumen</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? <TableRow><TableCell colSpan={5} className="text-center py-12"><Loader2 className="animate-spin mx-auto text-emerald-600" /></TableCell></TableRow> : 
           applicants.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center py-12 text-muted-foreground italic">Belum ada pendaftar untuk diverifikasi.</TableCell></TableRow> :
           applicants.map((a) => (
            <TableRow key={a.id}>
              <TableCell>
                <div className="font-bold">{a.profiles.full_name}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  <MessageSquare size={10} /> {a.profiles.whatsapp_number || 'Tidak ada No. WA'}
                </div>
              </TableCell>
              <TableCell>{a.study_programs?.name}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  {a.documents.map((d) => (
                    <Badge key={d.id} variant="secondary" className="text-[10px]">
                      {d.document_type}
                    </Badge>
                  ))}
                  {a.documents.length === 0 && <span className="text-xs text-red-400 italic">Kosong</span>}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant={a.status === 'verified' ? 'default' : a.status === 'rejected' ? 'destructive' : 'secondary'} className="capitalize">
                  {a.status === 'verified' ? 'Terverifikasi' : a.status === 'rejected' ? 'Ditolak' : 'Proses'}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 border-emerald-200"
                    onClick={() => handleVerify(a.id, 'verified', a.profiles.whatsapp_number, a.profiles.full_name)}
                    disabled={verifying === a.id}
                    title="Setujui Berkas"
                  >
                    {verifying === a.id ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="bg-red-50 text-red-700 hover:bg-red-100 hover:text-red-800 border-red-200"
                    onClick={() => handleVerify(a.id, 'rejected', a.profiles.whatsapp_number, a.profiles.full_name)}
                    disabled={verifying === a.id}
                    title="Tolak Berkas"
                  >
                    {verifying === a.id ? <Loader2 size={16} className="animate-spin" /> : <XCircle size={16} />}
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    title="Lihat Detail"
                    onClick={() => {
                      setSelectedApplicant(a);
                      setDetailOpen(true);
                    }}
                  >
                    <Eye size={16} />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-3xl h-[80vh] flex flex-col">
          <DialogHeader>
             <DialogTitle>Detail Dokumen - {selectedApplicant?.profiles.full_name}</DialogTitle>
             <DialogDescription className="hidden">Detail dan preview dokumen pendaftar untuk verifikasi.</DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-hidden flex flex-col gap-4">
             <div className="grid grid-cols-2 gap-4 p-4 bg-muted/20 rounded-lg text-sm">
                <div>
                  <span className="text-muted-foreground block text-xs">Program Studi</span>
                  <span className="font-semibold">{selectedApplicant?.study_programs?.name}</span>
                </div>
                <div>
                   <span className="text-muted-foreground block text-xs">WhatsApp</span>
                   <span className="font-semibold">{selectedApplicant?.profiles.whatsapp_number}</span>
                </div>
             </div>
             
             <h4 className="font-bold text-sm px-1">Dokumen Lampiran:</h4>
             <ScrollArea className="flex-1 border rounded-md p-4 bg-muted/10">
                {selectedApplicant?.documents.length === 0 ? (
                  <div className="text-center py-20 text-muted-foreground italic">Tidak ada dokumen diunggah.</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedApplicant?.documents.map((doc) => (
                      <div key={doc.id} className="border bg-white rounded-xl flex flex-col shadow-sm overflow-hidden">
                         <div className="flex items-center justify-between p-3 border-b bg-muted/5">
                           <span className="text-xs font-bold uppercase text-muted-foreground">{doc.document_type}</span>
                           <Button size="sm" variant="outline" className="h-6 text-[10px] uppercase tracking-wider">Verifikasi</Button>
                         </div>
                         <div className="aspect-square bg-zinc-50 flex items-center justify-center relative group p-4">
                            {/* Logic to show image preview if it's an image, else generic icon */}
                            {
                              ['foto', 'photo', 'picture', 'image'].some(k => doc.document_type.toLowerCase().includes(k)) ||
                              /\.(jpg|jpeg|png|webp)(\?.*)?$/i.test(doc.file_url) 
                            ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={doc.file_url} alt="Preview" className="w-full h-full object-contain" />
                            ) : (
                              <div className="flex flex-col items-center gap-2 text-center">
                                <div className="p-3 bg-indigo-50 rounded-lg">
                                  <div className="text-2xl">📄</div>
                                </div>
                                <span className="text-xs text-muted-foreground max-w-[150px] break-words line-clamp-2">
                                  {doc.file_url.split('/').pop()}
                                </span>
                              </div>
                            )}
                         </div>
                         <div className="p-2 bg-white mt-auto border-t">
                           <Button asChild size="sm" variant="secondary" className="w-full">
                             <Link href={doc.file_url} target="_blank">Buka Dokumen</Link>
                           </Button>
                         </div>
                      </div>
                    ))}
                  </div>
                )}
             </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
