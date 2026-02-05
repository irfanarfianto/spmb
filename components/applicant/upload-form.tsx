"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2, FileText, Eye, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function DocumentUploadForm() {
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [fileDetails, setFileDetails] = useState<Record<string, { url: string; name: string }>>({});
  const [enrollmentId, setEnrollmentId] = useState<string | null>(null);
  
  const supabase = createClient();

  useEffect(() => {
    async function loadExistingDocuments() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: enrollment } = await supabase
          .from("enrollments")
          .select("id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (enrollment) {
          setEnrollmentId(enrollment.id);
          const { data: docs } = await supabase
            .from("documents")
            .select("document_type, file_url")
            .eq("enrollment_id", enrollment.id);

          if (docs) {
            setUploadedFiles(docs.map(d => d.document_type));
            
            const details: Record<string, { url: string; name: string }> = {};
            for (const doc of docs) {
              const bucket = doc.document_type === 'photo' ? 'photos' : 'documents';
              const { data: { publicUrl } } = supabase.storage
                .from(bucket)
                .getPublicUrl(doc.file_url);
              
              details[doc.document_type] = {
                url: publicUrl,
                name: doc.file_url.split('/').pop() || 'File'
              };
            }
            setFileDetails(details);
          }
        }
      } catch (err) {
        console.error("Error loading documents:", err);
      } finally {
        setLoading(false);
      }
    }

    loadExistingDocuments();
  }, [supabase]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === 'photo' && !file.type.match('image/jp.*')) {
      setError("Foto harus berformat JPG/JPEG");
      return;
    }
    if (type === 'document' && file.type !== 'application/pdf') {
      setError("Dokumen harus berformat PDF");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      if (!enrollmentId) throw new Error("Mohon lengkapi profil Anda terlebih dahulu.");

      const bucket = type === 'photo' ? 'photos' : 'documents';
      const fileExt = file.name.split('.').pop();
      const fileName = `${enrollmentId}/${type}_${Date.now()}.${fileExt}`;

      const { data, error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Check if already exists in table to update or insert
      const { data: existingDoc } = await supabase
        .from("documents")
        .select("id")
        .eq("enrollment_id", enrollmentId)
        .eq("document_type", type)
        .maybeSingle();

      if (existingDoc) {
        await supabase.from("documents").update({
          file_url: data.path,
          updated_at: new Date().toISOString()
        }).eq("id", existingDoc.id);
      } else {
        await supabase.from("documents").insert({
          enrollment_id: enrollmentId,
          document_type: type,
          file_url: data.path
        });
      }

      if (!uploadedFiles.includes(type)) {
        setUploadedFiles(prev => [...prev, type]);
      }

      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(data.path);

      setFileDetails(prev => ({
        ...prev,
        [type]: { url: publicUrl, name: fileName.split('/').pop() || 'File' }
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan sistem");
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-emerald-500" /></div>;

  if (!enrollmentId) {
    return (
      <Alert variant="destructive" className="rounded-2xl border-red-500/20 bg-red-500/5">
        <AlertDescription className="font-bold text-xs uppercase tracking-wider">
          Mohon lengpaki <strong>Profil Saya</strong> terlebih dahulu sebelum mengunggah dokumen.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-8 max-w-3xl">
      {error && (
        <Alert variant="destructive" className="rounded-2xl border-red-500/20 bg-red-500/5">
          <AlertDescription className="font-bold text-xs">{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid md:grid-cols-2 gap-8">
        {/* Foto Upload */}
        <div className={cn(
          "p-8 border-2 border-dashed rounded-[2rem] space-y-6 transition-all duration-300",
          uploadedFiles.includes('photo') ? "bg-emerald-500/5 border-emerald-500/30" : "bg-zinc-100/30 dark:bg-white/5 border-zinc-200 dark:border-white/10"
        )}>
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-600">
               <Eye size={24} />
            </div>
            {uploadedFiles.includes('photo') && (
              <div className="px-3 py-1 bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg shadow-emerald-500/20">
                Terunggah
              </div>
            )}
          </div>

          <div className="space-y-1">
            <Label className="text-sm font-black uppercase tracking-[0.2em] text-foreground">Pas Foto Terbaru</Label>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Format: JPG/JPEG. Maks: 2MB</p>
          </div>

          {fileDetails['photo'] && (
            <div className="relative group rounded-2xl overflow-hidden border-2 border-white dark:border-white/10 shadow-xl aspect-[3/4] max-w-[150px] mx-auto">
               <Image src={fileDetails['photo'].url} alt="Preview" fill className="object-cover" />
               <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <a href={fileDetails['photo'].url} target="_blank" rel="noreferrer" className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white">
                    <Eye size={20} />
                  </a>
               </div>
            </div>
          )}

          <div className="relative">
            <Input 
              type="file" 
              accept=".jpg,.jpeg" 
              onChange={(e) => handleUpload(e, 'photo')}
              disabled={uploading}
              className="absolute inset-0 opacity-0 cursor-pointer z-10"
            />
            <Button variant="outline" className="w-full h-12 rounded-xl font-bold uppercase tracking-widest text-[10px] border-emerald-500/20 hover:bg-emerald-500/5 transition-all">
              {uploading ? <Loader2 className="animate-spin" /> : (uploadedFiles.includes('photo') ? "Ganti Foto" : "Pilih File Foto")}
            </Button>
          </div>
        </div>

        {/* Ijazah Upload */}
        <div className={cn(
          "p-8 border-2 border-dashed rounded-[2rem] space-y-6 transition-all duration-300",
          uploadedFiles.includes('document') ? "bg-indigo-500/5 border-indigo-500/30" : "bg-zinc-100/30 dark:bg-white/5 border-zinc-200 dark:border-white/10"
        )}>
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-600">
               <FileText size={24} />
            </div>
            {uploadedFiles.includes('document') && (
              <div className="px-3 py-1 bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg shadow-indigo-500/20">
                Terunggah
              </div>
            )}
          </div>

          <div className="space-y-1">
            <Label className="text-sm font-black uppercase tracking-[0.2em] text-foreground">Ijazah Terakhir</Label>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Format: PDF (Wajib). Maks: 5MB</p>
          </div>

          {fileDetails['document'] && (
            <div className="p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl flex items-center gap-3">
               <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center text-indigo-600">
                  <FileText size={20} />
               </div>
               <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-black text-indigo-700 dark:text-indigo-400 uppercase tracking-widest truncate">
                    {fileDetails['document'].name}
                  </p>
               </div>
               <a href={fileDetails['document'].url} target="_blank" rel="noreferrer" className="p-2 text-indigo-600 hover:bg-white rounded-lg transition-colors">
                  <Eye size={18} />
               </a>
            </div>
          )}

          <div className="relative">
            <Input 
              type="file" 
              accept=".pdf" 
              onChange={(e) => handleUpload(e, 'document')}
              disabled={uploading}
              className="absolute inset-0 opacity-0 cursor-pointer z-10"
            />
            <Button variant="outline" className="w-full h-12 rounded-xl font-bold uppercase tracking-widest text-[10px] border-indigo-500/20 hover:bg-indigo-500/5 transition-all">
              {uploading ? <Loader2 className="animate-spin" /> : (uploadedFiles.includes('document') ? "Ganti Ijazah" : "Pilih File PDF")}
            </Button>
          </div>
        </div>
      </div>

      <div className="bg-emerald-500/5 border border-emerald-500/10 p-6 rounded-[2rem] flex items-center gap-4 text-emerald-800 dark:text-emerald-400">
        <div className="p-3 bg-emerald-500/10 rounded-2xl shrink-0">
           <ShieldCheck size={24} />
        </div>
        <p className="text-xs font-bold leading-relaxed italic uppercase tracking-wider opacity-80">
          Seluruh berkas yang Anda unggah akan diverifikasi oleh sistem dan staf prodi. Mohon pastikan file dapat terbaca dengan jelas.
        </p>
      </div>
    </div>
  );
}
