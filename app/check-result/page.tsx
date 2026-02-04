"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Search, Loader2, CheckCircle2, XCircle, Clock, GraduationCap } from "lucide-react";
import Image from "next/image";

interface EnrollmentResult {
  enrollment: {
    id: number;
    enrollment_number: string;
    status: string;
    study_programs: { name: string };
    profiles: { full_name: string; date_of_birth: string };
  };
  admission: {
    status: string;
    notes?: string;
  } | null;
}

export default function CheckResultPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EnrollmentResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [form, setForm] = useState({
    enrollmentNumber: "",
    dateOfBirth: "",
  });

  const supabase = createClient();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // 0. Check if results are published
      const { data: setting } = await supabase
        .from("settings")
        .select("value")
        .eq("key", "graduation_results_published")
        .single();
      
      if (!setting || setting.value !== "true") {
        throw new Error("Mohon maaf, hasil kelulusan belum dipublikasikan oleh administrator.");
      }

      // 1. Call Secure RPC Function
      const { data: rpcData, error: rpcError } = await supabase
        .rpc('check_enrollment_status', { 
          e_number: form.enrollmentNumber.trim(), 
          dob: form.dateOfBirth 
        });

      if (rpcError) throw rpcError;
      
      if (!rpcData || rpcData.length === 0) {
        throw new Error("Data pendaftaran tidak ditemukan atau Tanggal Lahir salah.");
      }

      const match = rpcData[0]; // Get first match

      // Transform RPC result to state format
      setResult({
        enrollment: {
          id: 0, // Not needed for display
          enrollment_number: match.enrollment_number,
          status: 'verified', // dummy
          study_programs: { name: match.program_name },
          profiles: { full_name: match.full_name, date_of_birth: form.dateOfBirth }
        },
        admission: match.admission_status ? {
          status: match.admission_status,
          notes: match.admission_notes
        } : null
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center p-6 bg-gradient-to-br from-background to-muted overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="w-full max-w-xl space-y-8 relative z-10">
        <div className="text-center space-y-4">
          <div className="mx-auto w-24 h-24 relative mb-6 drop-shadow-xl animate-in fade-in zoom-in duration-700">
             <Image 
               src="/Logo-UIN.png" 
               alt="Logo UIN KH. Abdurrahman Wahid" 
               fill
               className="object-contain"
               priority
             />
          </div>
          <h1 className="text-4xl font-black tracking-tight text-foreground">
            PMB <span className="text-primary">PASCASARJANA</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-sm mx-auto">
            Masukkan data pendaftaran Anda untuk memeriksa status kelulusan.
          </p>
        </div>

        <Card className="shadow-2xl border-muted/50 backdrop-blur-sm bg-card/80">
          <CardHeader className="space-y-1 pb-6">
            <CardTitle className="text-xl">Verifikasi Identitas</CardTitle>
            <CardDescription>
              Pastikan data yang dimasukkan sesuai dengan kartu ujian.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <Label htmlFor="enrollmentNumber" className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Nomor Pendaftaran</Label>
                    <div className="relative">
                       <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                       <Input 
                         id="enrollmentNumber" 
                         placeholder="PMB-XXXX" 
                         className="pl-9 h-11 font-medium bg-background/50 border-input/60 focus:bg-background transition-all"
                         value={form.enrollmentNumber}
                         onChange={(e) => setForm({...form, enrollmentNumber: e.target.value})}
                         required 
                       />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <Label htmlFor="dob" className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Tanggal Lahir</Label>
                    <Input 
                      id="dob" 
                      type="date"
                      className="h-11 font-medium bg-background/50 border-input/60 focus:bg-background transition-all"
                      value={form.dateOfBirth}
                      onChange={(e) => setForm({...form, dateOfBirth: e.target.value})}
                      required 
                    />
                 </div>
              </div>

              {error && (
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm font-medium flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                  <XCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full h-12 text-base font-bold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all" disabled={loading}>
                {loading ? <Loader2 className="animate-spin mr-2" /> : "Lihat Hasil Kelulusan"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {result && (
          <div className="animate-in fade-in slide-in-from-bottom-5 duration-700 ease-out">
             <div className="relative group perspective-1000">
                <div className={`absolute -inset-1 rounded-2xl blur opacity-30 transition-all duration-500 group-hover:opacity-50
                   ${result.admission?.status === 'passed' ? 'bg-gradient-to-r from-emerald-600 to-green-400' : 
                     result.admission?.status === 'failed' ? 'bg-gradient-to-r from-red-600 to-pink-500' : 
                     'bg-gradient-to-r from-blue-600 to-cyan-400'}`}>
                </div>
                
                <Card className={`relative overflow-hidden border-0 shadow-2xl
                   ${result.admission?.status === 'passed' ? 'bg-gradient-to-br from-emerald-600 to-emerald-500 text-white dark:text-white' : 
                     result.admission?.status === 'failed' ? 'bg-gradient-to-br from-red-600 to-rose-500 text-white dark:text-white' : 
                     'bg-gradient-to-br from-blue-600 to-indigo-500 text-white dark:text-white'}`}>
                    
                    {/* Watermark Icon */}
                    <div className="absolute -right-8 -bottom-8 opacity-20 transform rotate-12">
                       {result.admission?.status === 'passed' ? <CheckCircle2 size={200} /> : 
                        result.admission?.status === 'failed' ? <XCircle size={200} /> : 
                        <Clock size={200} />}
                    </div>

                    <CardContent className="p-10 text-center relative z-10">
                       <div className="inline-flex p-3 rounded-full bg-white/20 backdrop-blur-sm mb-6 shadow-inner ring-1 ring-white/30">
                          {result.admission?.status === 'passed' ? <CheckCircle2 size={40} className="text-white drop-shadow-md" /> : 
                           result.admission?.status === 'failed' ? <XCircle size={40} className="text-white drop-shadow-md" /> : 
                           <Clock size={40} className="text-white drop-shadow-md animate-pulse" />}
                       </div>
                       
                       <div className="space-y-2 mb-8">
                          <p className="text-sm font-medium opacity-90 uppercase tracking-widest">{result.enrollment.enrollment_number}</p>
                          <h2 className="text-4xl font-black tracking-tight drop-shadow-sm">{result.enrollment.profiles.full_name}</h2>
                          <p className="text-xl font-medium opacity-90 border-b border-white/20 pb-4 inline-block">{result.enrollment.study_programs.name}</p>
                       </div>

                       <div className="space-y-3 bg-white/10 rounded-xl p-6 backdrop-blur-md border border-white/10">
                          <p className="text-base font-medium opacity-80">Dinyatakan:</p>
                          <div className="text-4xl md:text-5xl font-black uppercase tracking-widest drop-shadow-md">
                             {result.admission?.status === 'passed' ? 'LULUS' : 
                              result.admission?.status === 'failed' ? 'TIDAK LULUS' : 
                              'SEDANG DIPROSES'}
                          </div>
                          {result.admission?.notes && (
                             <p className="text-sm font-medium mt-4 bg-black/20 p-3 rounded-lg inline-block text-white/90">
                                Catatan: {result.admission.notes}
                             </p>
                          )}
                       </div>

                       {result.admission?.status === 'passed' && (
                          <div className="mt-8">
                             <Button variant="secondary" size="lg" className="font-bold shadow-lg" onClick={() => window.open('/auth/login', '_self')}>
                                Lanjutkan Registrasi
                             </Button>
                          </div>
                       )}
                    </CardContent>
                 </Card>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
