import { LoginForm } from "@/components/login-form";
import { Suspense } from "react";
import Image from "next/image";
import { GraduationCap, Landmark, ShieldCheck } from "lucide-react";

export default function Page() {
  return (
    <div className="flex min-h-screen w-full bg-background overflow-hidden">
      {/* Sisi Kiri: Branding & Visual (Hanya tampil di Desktop) */}
      <div className="hidden lg:flex lg:w-3/5 xl:w-[65%] relative flex-col justify-between p-12 text-white overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0 scale-105 animate-pulse-slow">
           <Image 
             src="/academic_bg_spmb.png" // Menggunakan asset yang telah digenerate (pastikan di-copy ke public)
             alt="Academic Background"
             fill
             className="object-cover brightness-[0.4] saturate-[0.8]"
             priority
           />
           <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/80 via-emerald-900/40 to-transparent" />
        </div>

        {/* Content Top */}
        <div className="relative z-10 flex items-center gap-4">
          <div className="p-1 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
            <Image 
              src="/Logo-UIN.png" 
              alt="Logo UIN" 
              width={50} 
              height={50} 
              className="brightness-0 invert p-1" 
            />
          </div>
          <div className="flex flex-col">
            <div className="font-black text-2xl tracking-tighter uppercase leading-none">
              Pass <span className="text-emerald-400">Pekalongan</span>
            </div>
            <div className="text-[10px] font-bold tracking-[0.3em] text-emerald-400/80 uppercase">
              Pascasarjana UIN Gus Dur
            </div>
          </div>
        </div>

        {/* Content Middle */}
        <div className="relative z-10 max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold tracking-[0.2em] uppercase">
            <GraduationCap size={14} /> Official Admissions Portal
          </div>
          <h1 className="text-5xl xl:text-7xl font-black leading-[1.1] tracking-tight">
             Membangun <br /> 
             <span className="text-emerald-400">Intelegensia</span> <br />
             Masa Depan.
          </h1>
          <p className="text-lg text-emerald-100/70 max-w-lg font-medium leading-relaxed">
            Selamat datang di Sistem Penerimaan Mahasiswa Baru Pascasarjana UIN K.H. Abdurrahman Wahid Pekalongan.
          </p>
        </div>

        {/* Content Bottom */}
        <div className="relative z-10 flex items-center gap-8 text-white/50 text-xs font-bold tracking-widest pt-8 border-t border-white/10">
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-emerald-500" /> TERVERIFIKASI SISTEM
          </div>
          <div>© 2024 UIN KH. ABDURRAHMAN WAHID</div>
        </div>
      </div>

      {/* Sisi Kanan: Login Form */}
      <div className="w-full lg:w-2/5 xl:w-[35%] flex items-center justify-center p-8 bg-zinc-50 dark:bg-zinc-950 relative">
        {/* Subtle Decorative Element for Right Side */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/5 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2" />
        
        <div className="w-full max-w-[400px] relative z-10 animate-in fade-in slide-in-from-right-4 duration-700">
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
