"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Copy, Check, ArrowRight, ShieldCheck, User } from "lucide-react";

export function SignUpForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [successData, setSuccessData] = useState<{ serial: string; pin: string } | null>(null);
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const router = useRouter();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    // 1. Validasi Jadwal & Status Sistem
    try {
      const { data: settingsData } = await supabase
        .from("settings")
        .select("key, value");
      
      const getSetting = (key: string) => {
        const val = settingsData?.find(s => s.key === key)?.value;
        try { return JSON.parse(val || ""); } catch { return val; }
      };

      const maintenance = getSetting("maintenance_mode");
      const regOpen = getSetting("is_registration_open");
      const startDate = getSetting("registration_start_date");
      const endDate = getSetting("registration_end_date");

      if (maintenance === true) {
        throw new Error("Sistem sedang dalam pemeliharaan rutin. Mohon coba lagi beberapa saat lagi.");
      }

      if (regOpen === false) {
        throw new Error("Pendaftaran akun baru saat ini sedang ditutup oleh administrator.");
      }

      const now = new Date();
      if (startDate && new Date(startDate) > now) {
        throw new Error(`Pendaftaran belum dibuka. Silakan kembali pada tanggal ${new Date(startDate).toLocaleDateString('id-ID')}.`);
      }
      if (endDate && new Date(endDate + "T23:59:59") < now) {
        throw new Error("Masa pendaftaran telah berakhir. Silakan hubungi sekretariat PMB.");
      }

      // 2. Generate Nomor Seri (Tahun + 5 Digit Acak)
      const year = now.getFullYear();
      const randomSerial = Math.floor(10000 + Math.random() * 90000);
      const generatedSerial = `${year}${randomSerial}`;

      // 3. Generate PIN Otomatis (6 Digit Acak)
      const generatedPin = Math.floor(100000 + Math.random() * 899999).toString();

      // 4. CEK APAKAH SUDAH AKTIF DI PROFILES (AUTH PERMANEN)
      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", email)
        .single();

      if (existingProfile) {
        throw new Error("Email ini sudah terdaftar dan aktif. Silakan masuk ke dashboard.");
      }

      // 5. UPSERT KE TABEL REGISTRASI (Ganti data lama jika belum aktif)
      const { error: upsertError } = await supabase
        .from("registrations")
        .upsert({
          email,
          full_name: fullName,
          serial_number: generatedSerial,
          pin: generatedPin,
          status: 'pending'
        }, { onConflict: 'email' });

      if (upsertError) throw upsertError;

      // Berhasil: Tampilkan data pendaftaran baru ke pengguna
      setSuccessData({
        serial: generatedSerial,
        pin: generatedPin
      });

    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan pendaftaran.");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (label: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLabel(label);
    setTimeout(() => setCopiedLabel(null), 2000);
  };

  if (successData) {
    return (
      <div className={cn("flex flex-col gap-6", className)} {...props}>
        <Card className="border-border dark:border-white/10 bg-card/60 backdrop-blur-xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-500">
          <CardHeader className="text-center pt-10">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-emerald-500 dark:bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-lg transform rotate-3 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none" />
                <ShieldCheck size={40} className="relative z-10" />
              </div>
            </div>
            <CardTitle className="text-3xl font-extrabold tracking-tight text-emerald-950 dark:text-emerald-50 text-center">
              Pendaftaran Berhasil!
            </CardTitle>
            <CardDescription className="text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-widest text-[10px] mt-2">
              Mohon Simpan Data Login Anda Berikut Ini
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8 pb-10 px-8">
            <div className="grid gap-4">
              {/* Nomor Seri */}
              <div className="p-5 bg-muted/30 dark:bg-zinc-900/50 border border-border dark:border-white/10 rounded-2xl shadow-sm relative group hover:border-emerald-500/30 transition-all">
                <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground block mb-2">Nomor Seri Pendaftaran</Label>
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-bold font-mono tracking-tighter text-foreground">{successData.serial}</span>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard("Nomor Seri", successData.serial)} className="text-emerald-500 hover:bg-emerald-500/10 rounded-xl flex items-center gap-2">
                    {copiedLabel === "Nomor Seri" ? (
                      <>
                        <span className="text-[10px] font-bold uppercase tracking-widest">Tersalin</span>
                        <Check size={16} />
                      </>
                    ) : (
                      <Copy size={16} />
                    )}
                  </Button>
                </div>
              </div>

              {/* PIN */}
              <div className="p-5 bg-muted/30 dark:bg-zinc-900/50 border border-border dark:border-white/10 rounded-2xl shadow-sm relative group hover:border-emerald-500/30 transition-all">
                <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground block mb-2">PIN Akses (Kode Rahasia)</Label>
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-bold font-mono tracking-tighter text-foreground">{successData.pin}</span>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard("PIN", successData.pin)} className="text-emerald-500 hover:bg-emerald-500/10 rounded-xl flex items-center gap-2">
                    {copiedLabel === "PIN" ? (
                      <>
                        <span className="text-[10px] font-bold uppercase tracking-widest">Tersalin</span>
                        <Check size={16} />
                      </>
                    ) : (
                      <Copy size={16} />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-6">
               <div className="bg-amber-50 dark:bg-amber-500/5 border border-amber-200 dark:border-amber-500/20 p-5 rounded-2xl flex gap-4 items-start shadow-sm">
                  <div className="p-2 bg-amber-500/10 rounded-lg text-amber-600 dark:text-amber-500 shrink-0">
                    <ShieldCheck size={18} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold text-amber-900 dark:text-amber-400 uppercase tracking-widest">Peringatan Keamanan</p>
                    <p className="text-xs font-medium text-amber-800/80 dark:text-amber-500/70 leading-relaxed">
                      Mohon simpan data di atas dengan aman. Sistem tidak akan menampilkan PIN ini lagi demi melindungi privasi akun Anda.
                    </p>
                  </div>
               </div>
               
               <Button 
                className="w-full h-16 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm uppercase tracking-widest rounded-xl shadow-xl shadow-emerald-500/20 transition-all active:scale-95"
                onClick={() => router.push("/auth/login")}
              >
                MASUK KE DASHBOARD <ArrowRight className="ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="border-border dark:border-white/5 shadow-2xl overflow-hidden bg-card/60 backdrop-blur-xl">
        <div className="h-1.5 bg-emerald-600 w-full" />
        <CardHeader className="space-y-4 pt-10">
           <div className="flex justify-center">
             <div className="w-16 h-16 bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm">
                <User size={32} />
             </div>
           </div>
           <div className="text-center space-y-2">
              <CardTitle className="text-3xl font-bold tracking-tight text-foreground">Daftar Akun Baru</CardTitle>
              <CardDescription className="text-xs font-medium text-muted-foreground max-w-[240px] mx-auto">
                Silakan lengkapi biodata singkat Anda untuk mendapatkan akses ke portal pendaftaran.
              </CardDescription>
           </div>
        </CardHeader>
        <CardContent className="pb-10 pt-2 px-8">
          <form onSubmit={handleSignUp} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                   Nama Lengkap <span className="text-[8px] font-medium lowecase">(Sesuai Ijazah)</span>
                </Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="Nama Lengkap Anda"
                  className="h-12 bg-muted/20 border-border focus:ring-emerald-500/20 rounded-xl transition-all font-medium px-4 text-sm"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                   Alamat Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="nama@email.com"
                  className="h-12 bg-muted/20 border-border focus:ring-emerald-500/20 rounded-xl transition-all font-medium px-4 text-sm"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              
              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[10px] font-bold text-red-600 dark:text-red-400 text-center italic">
                   Gagal: {error}
                </div>
              )}

              <Button type="submit" className="w-full h-14 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm uppercase tracking-widest mt-4 rounded-xl transition-all shadow-xl shadow-emerald-500/20 active:scale-[0.98]" disabled={isLoading}>
                {isLoading ? "Memproses Data..." : "Daftar Akun"}
              </Button>
            </div>
            
            <div className="text-center pt-2">
               <p className="text-xs font-medium text-muted-foreground">
                  Sudah memiliki akun?{" "}
                  <Link href="/auth/login" className="text-emerald-600 dark:text-emerald-500 font-bold hover:underline underline-offset-4">
                    Masuk di sini
                  </Link>
               </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
