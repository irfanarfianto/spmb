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
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ShieldCheck, LogIn, Mail, Lock } from "lucide-react";

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const message = searchParams.get("message");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      let loginEmail = email;
      let finalPassword = password;

      // 1. CEK APAKAH LOGIN MENGGUNAKAN NOMOR SERI
      if (!email.includes("@")) {
        // Cek dulu di tabel profiles (untuk user yang sudah aktif)
        const { data: profile } = await supabase
          .from("profiles")
          .select("email, serial_number")
          .eq("serial_number", email)
          .single();

        if (profile?.email) {
          loginEmail = profile.email;
        } else {
          // 2. JIKA TIDAK ADA DI PROFILES, CEK DI TABEL REGISTRASI (BELUM AKTIF)
          const { data: reg, error: regError } = await supabase
            .from("registrations")
            .select("*")
            .eq("serial_number", email)
            .eq("pin", password)
            .single();

          if (regError || !reg) {
            throw new Error("Nomor Seri atau PIN tidak valid.");
          }

          // 3. AUTO-REGISTER: Buat akun Auth permanen karena PIN cocok
          const { error: authError } = await supabase.auth.signUp({
            email: reg.email,
            password: reg.pin,
            options: {
              data: {
                full_name: reg.full_name,
                serial_number: reg.serial_number,
                role: 'applicant'
              }
            }
          });

          if (authError) throw authError;

          // Hapus data pendaftaran setelah berhasil migrasi ke Auth (opsional: atau ubah status)
          await supabase.from("registrations").delete().eq("id", reg.id);
          
          loginEmail = reg.email;
          finalPassword = reg.pin;
        }
      }

      // 4. LOGIN KE SISTEM
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: finalPassword,
      });

      if (signInError) throw signInError;
      
      // Arahkan ke dashboard pelamar agar tidak looping di landing page
      router.push("/applicant");
      router.refresh(); 
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes("Invalid login credentials")) {
          setError("Nomor Seri / Email atau PIN Anda salah.");
        } else {
          setError(error.message);
        }
      } else {
        setError("Terjadi kesalahan saat masuk.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="border-border shadow-xl overflow-hidden bg-card">
        <div className="h-1.5 bg-emerald-600 w-full" />
        <CardHeader className="space-y-4 pt-10">
          <div className="flex justify-center">
             <div className="w-20 h-20 bg-emerald-500/10 dark:bg-emerald-500/20 rounded-3xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm border border-emerald-500/20 animate-in zoom-in-50 duration-500">
                <ShieldCheck size={40} />
             </div>
          </div>
          <div className="text-center space-y-2">
            <CardTitle className="text-2xl font-black tracking-tight uppercase text-foreground">Masuk Sistem</CardTitle>
            <CardDescription className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground max-w-[200px] mx-auto">
              Portal Akademik Pascasarjana UIN Pekalongan
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pb-10 pt-2 px-8">
          <form onSubmit={handleLogin} className="space-y-5">
            {message && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 px-4 py-3 rounded-xl text-[11px] font-bold text-center italic animate-in slide-in-from-top-2 duration-300">
                {message}
              </div>
            )}
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                   <Mail size={12} className="text-emerald-500" /> Nomor Seri / Email
                </Label>
                <Input
                  id="email"
                  type="text"
                  placeholder="Contoh: 202412345"
                  className="h-12 bg-muted/30 border-border focus:ring-emerald-500/20 transition-all font-medium rounded-xl px-4 text-sm"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Lock size={12} className="text-emerald-500" /> PIN Pendaftaran
                  </Label>
                  <Link
                    href="/auth/forgot-password"
                    className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    Lupa PIN?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••"
                  className="h-12 bg-muted/30 border-border focus:ring-emerald-500/20 transition-all font-mono tracking-widest rounded-xl px-4 text-sm"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[10px] font-bold text-red-600 dark:text-red-400 text-center italic animate-shake">
                   {error}
                </div>
              )}

              <Button type="submit" className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-widest mt-2 rounded-xl transition-all shadow-lg shadow-emerald-600/20 dark:shadow-none active:scale-[0.98]" disabled={isLoading}>
                {isLoading ? "Sinkronisasi..." : (
                  <span className="flex items-center gap-2">
                    MASUK KE AKUN <LogIn size={16} />
                  </span>
                )}
              </Button>
            </div>

            <div className="text-center pt-2">
               <p className="text-[10px] font-semibold text-muted-foreground">
                  Belum memiliki akses?{" "}
                  <Link href="/auth/sign-up" className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline underline-offset-4">
                    Pendaftaran Baru
                  </Link>
               </p>
            </div>
          </form>
        </CardContent>
      </Card>
      <div className="flex flex-col items-center gap-3 opacity-50 dark:opacity-40">
         <Image src="/Logo-UIN.png" alt="Logo UIN" width={48} height={48} className="h-12 w-auto dark:brightness-0 dark:invert" />
         <p className="text-[8px] font-medium uppercase tracking-[0.4em] text-foreground text-center leading-relaxed">
            PT. GSP Indonesia <br /> x <br /> UIN KH. Abdurrahman Wahid
         </p>
      </div>
    </div>
  );
}
