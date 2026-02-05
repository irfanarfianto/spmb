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
      const { data: { user: authUser }, error: signInError } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: finalPassword,
      });

      if (signInError) throw signInError;

      if (authUser) {
        // Ambil role dari profiles untuk menentukan dashboard yang tepat
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", authUser.id)
          .maybeSingle();

        const role = profile?.role || 'applicant';
        
        // Mapping redirect berdasarkan role
        const redirects: Record<string, string> = {
          super_admin: "/super-admin",
          admin: "/admin",
          department: "/department",
          applicant: "/applicant"
        };

        const targetPath = redirects[role] || "/applicant";
        
        router.push(targetPath);
        router.refresh();
      }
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
      <Card className="border-none shadow-2xl overflow-hidden bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl rounded-[2rem] ring-1 ring-black/5 dark:ring-white/5">
        <CardHeader className="space-y-4 pt-12 text-center">
          <div className="flex justify-center mb-2">
             <Image 
               src="/Logo-UIN.png" 
               alt="Logo UIN" 
               width={64} 
               height={64} 
               className="dark:brightness-0 dark:invert drop-shadow-sm" 
             />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-3xl font-black tracking-tight text-foreground uppercase">Masuk</CardTitle>
            <CardDescription className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] leading-relaxed">
              Sistem Informasi Pascasarjana
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pb-12 pt-6 px-10">
          <form onSubmit={handleLogin} className="space-y-6">
            {message && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 px-4 py-3 rounded-2xl text-[11px] font-bold text-center italic">
                {message}
              </div>
            )}
            
            <div className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/80 ml-1">
                   Nomor Seri / Email
                </Label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted-foreground group-focus-within:text-emerald-500 transition-colors">
                    <Mail size={18} />
                  </div>
                  <Input
                    id="email"
                    type="text"
                    placeholder="202412345 atau email@anda.com"
                    className="h-14 pl-12 bg-zinc-100/50 dark:bg-zinc-800/50 border-transparent focus:border-emerald-500/30 focus:ring-emerald-500/10 transition-all font-semibold rounded-2xl text-sm"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between ml-1">
                  <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/80">
                    PIN Pendaftaran
                  </Label>
                  <Link
                    href="/auth/forgot-password"
                    className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 transition-colors"
                  >
                    Lupa PIN?
                  </Link>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-muted-foreground group-focus-within:text-emerald-500 transition-colors">
                    <Lock size={18} />
                  </div>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••"
                    className="h-14 pl-12 bg-zinc-100/50 dark:bg-zinc-800/50 border-transparent focus:border-emerald-500/30 focus:ring-emerald-500/10 transition-all font-mono tracking-[0.4em] rounded-2xl text-sm"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-2xl text-[10px] font-bold text-red-600 dark:text-red-400 text-center leading-relaxed animate-shake">
                   {error}
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full h-14 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl transition-all shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/30 active:scale-[0.98] disabled:opacity-50" 
                disabled={isLoading}
              >
                {isLoading ? (
                   <span className="flex items-center gap-2">
                     <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                     SINKRONISASI...
                   </span>
                ) : (
                  <span className="flex items-center gap-2">
                    MASUK SISTEM <LogIn size={18} />
                  </span>
                )}
              </Button>
            </div>

            <div className="text-center pt-4 border-t border-zinc-100 dark:border-zinc-800">
               <p className="text-[10px] font-bold text-muted-foreground tracking-wider uppercase">
                  Belum memiliki akses?{" "}
                  <Link href="/auth/sign-up" className="text-emerald-600 dark:text-emerald-400 font-black hover:text-emerald-500 transition-colors ml-1">
                    Daftar Baru
                  </Link>
               </p>
            </div>
          </form>
        </CardContent>
      </Card>
      
      <p className="text-[9px] font-bold uppercase tracking-[0.4em] text-center text-muted-foreground/50">
         UIN KH. ABDURRAHMAN WAHID
      </p>
    </div>
  );
}
