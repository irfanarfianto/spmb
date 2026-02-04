"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2, FileText, Eye } from "lucide-react";
import Image from "next/image";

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
            
            // Generate public URLs for preview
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

    // Validate size and type (point 8 in guide)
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

      // Register in documents table
      await supabase.from("documents").insert({
        enrollment_id: enrollmentId,
        document_type: type,
        file_url: data.path
      });

      setUploadedFiles(prev => [...prev, type]);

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

  if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;

  if (!enrollmentId) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          Mohon lengpaki <strong>Profil Saya</strong> terlebih dahulu sebelum mengunggah dokumen.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-8 max-w-2xl">
      {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}

      <div className="grid gap-6">
        {/* Foto Upload */}
        <div className="p-6 border-2 border-dashed rounded-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-lg font-bold">Pas Foto</Label>
              <p className="text-sm text-muted-foreground">Format: JPG/JPEG. Maks: 2MB</p>
            </div>
            {uploadedFiles.includes('photo') && <CheckCircle className="text-green-500" />}
          </div>

          {fileDetails['photo'] && (
            <div className="flex items-center gap-4 p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl mb-2 animate-in fade-in slide-in-from-top-2 duration-500">
               <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-white shadow-sm shrink-0">
                  <Image src={fileDetails['photo'].url} alt="Preview" className="w-full h-full object-cover" />
               </div>
               <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-1">Pas Foto Terunggah</p>
                  <p className="text-xs truncate font-medium text-muted-foreground">{fileDetails['photo'].name}</p>
                  <div className="flex gap-2 mt-2">
                    <Button asChild variant="secondary" size="sm" className="h-7 text-[10px] font-bold uppercase tracking-wider px-3">
                        <a href={fileDetails['photo'].url} target="_blank" rel="noreferrer">
                          <Eye size={12} className="mr-1.5" /> Lihat
                        </a>
                    </Button>
                  </div>
               </div>
            </div>
          )}

          <div className="flex items-center gap-4">
            <Input 
              type="file" 
              accept=".jpg,.jpeg" 
              onChange={(e) => handleUpload(e, 'photo')}
              disabled={uploading}
              className="cursor-pointer"
            />
          </div>
        </div>

        {/* Ijazah Upload */}
        <div className="p-6 border-2 border-dashed rounded-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-lg font-bold">Ijazah Pendidikan Terakhir</Label>
              <p className="text-sm text-muted-foreground">Format: Hanya PDF. Maks: 5MB</p>
            </div>
            {uploadedFiles.includes('document') && <CheckCircle className="text-green-500" />}
          </div>

          {fileDetails['document'] && (
            <div className="flex items-center gap-4 p-4 bg-blue-500/5 border border-blue-500/20 rounded-2xl mb-2 animate-in fade-in slide-in-from-top-2 duration-500">
               <div className="w-16 h-16 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 shrink-0 border-2 border-white shadow-sm">
                  <FileText size={28} />
               </div>
               <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">Ijazah Terunggah</p>
                  <p className="text-xs truncate font-medium text-muted-foreground">{fileDetails['document'].name}</p>
                  <div className="flex gap-2 mt-2">
                    <Button asChild variant="secondary" size="sm" className="h-7 text-[10px] font-bold uppercase tracking-wider px-3">
                        <a href={fileDetails['document'].url} target="_blank" rel="noreferrer">
                          <Eye size={12} className="mr-1.5" /> Lihat PDF
                        </a>
                    </Button>
                  </div>
               </div>
            </div>
          )}

          <Input 
            type="file" 
            accept=".pdf" 
            onChange={(e) => handleUpload(e, 'document')}
            disabled={uploading}
            className="cursor-pointer"
          />
        </div>
      </div>

      <div className="flex justify-between items-center bg-muted/30 p-4 rounded-lg">
        <p className="text-sm text-muted-foreground italic">File akan diverifikasi otomatis oleh staf prodi setelah dikirim.</p>
        {uploading && <Loader2 className="animate-spin text-primary" />}
      </div>
    </div>
  );
}
