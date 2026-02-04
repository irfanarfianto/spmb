"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { 
  ArrowRight, 
  FileText, 
  ShieldCheck,
  School,
  GraduationCap,
  Sparkles,
  ArrowUpRight
} from "lucide-react";

export default function Home() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const checkUser = async () => {
      try {
        const { data: { user: activeUser } } = await supabase.auth.getUser();
        if (!activeUser) return;
        
        setUser(activeUser);
        console.log("SPMB Debug: User found", activeUser.id);
        
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", activeUser.id)
          .maybeSingle();

        if (profileError) {
          console.error("SPMB Debug: Profile fetch error", profileError);
          return;
        }

        console.log("SPMB Debug: Profile role", profile?.role);

        if (profile?.role) {
          if (profile.role === "super_admin") window.location.href = "/super-admin";
          else if (profile.role === "admin") window.location.href = "/admin";
          else if (profile.role === "department") window.location.href = "/department";
          else if (profile.role === "applicant") window.location.href = "/applicant";
        } else {
          // Fallback: Jika profil belum tersinkron, anggap pendaftar baru
          console.log("SPMB Debug: No role found, defaulting to applicant");
          window.location.href = "/applicant";
        }
      } catch (err) {
        console.error("SPMB Debug: Fatal auth check error", err);
      }
    };
    checkUser();

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [router, supabase]);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans selection:bg-emerald-500/30">
      
      {/* BACKGROUND EFFECTS (DBS SPARK INSPIRED) */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-background">
        {/* Glow Blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[20%] right-[-5%] w-[30%] h-[50%] bg-blue-500/10 blur-[120px] rounded-full" />
        <div className="absolute top-[40%] right-[10%] w-[20%] h-[20%] bg-purple-500/5 blur-[100px] rounded-full" />
        
        {/* Refined Dot Grid */}
        <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)] opacity-20" />
      </div>

      {/* 1. STICKY MODERN NAVBAR */}
      <nav 
        className={`fixed top-0 w-full z-[100] transition-all duration-300 border-b ${
          isScrolled 
            ? "bg-background/80 backdrop-blur-xl border-border py-3 shadow-sm" 
            : "bg-black/20 backdrop-blur-sm border-transparent py-5"
        }`}
      >
        <div className="container mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative">
              <Image 
                src="/Logo-UIN.png" 
                alt="Logo UIN" 
                width={100}
                height={40}
                className={`h-10 w-auto object-contain transition-transform group-hover:scale-110 duration-500 ${
                  isScrolled ? "dark:brightness-0 dark:invert" : "brightness-0 invert"
                }`}
              />
              <div className="absolute -inset-2 bg-emerald-500/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="flex flex-col -space-y-1">
              <span className={`text-xl font-bold tracking-tight transition-colors ${
                isScrolled ? "text-foreground" : "text-white"
              }`}>Pascasarjana</span>
              <span className={`text-[10px] font-semibold tracking-[0.15em] uppercase transition-colors ${
                isScrolled ? "text-muted-foreground" : "text-white/70"
              }`}>UIN KH. Abdurrahman Wahid</span>
            </div>
          </Link>

          <div className="hidden lg:flex gap-10 items-center">
            {["Alur", "Program", "Kontak"].map((item) => (
              <Link 
                key={item} 
                href={`#${item.toLowerCase()}`} 
                className={`text-xs font-bold uppercase tracking-[0.2em] hover:text-emerald-500 transition-all hover:translate-y-[-1px] ${
                  isScrolled ? "text-muted-foreground" : "text-white/80"
                }`}
              >
                {item}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:block">
              <ThemeSwitcher />
            </div>
            {user ? (
              <Link href="/applicant">
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full px-6 text-xs font-bold uppercase tracking-widest shadow-lg shadow-emerald-600/20 active:scale-95 transition-all">
                  Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="ghost" className={`text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-500/10 ${
                    isScrolled ? "" : "text-white hover:text-white"
                  }`}>
                    Masuk
                  </Button>
                </Link>
                <Link href="/auth/sign-up">
                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full px-6 text-xs font-bold uppercase tracking-widest shadow-lg shadow-emerald-600/20 active:scale-95 transition-all">
                    Daftar Baru
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* 2. HERO SECTION - CLEAN TEXT OVER BRIGHT BACKGROUND */}
      <section className="relative min-h-screen flex items-center justify-center pt-24 overflow-hidden">
        {/* Background Image - Visible */}
        <div className="absolute inset-0 z-0">
          <motion.div 
            initial={{ scale: 1.1, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.5 }}
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <Image 
              src="/hero-students.jpg" 
              alt="Students Background" 
              fill
              className="w-full h-full object-cover"
              priority
              loading="eager"
            />
          </motion.div>
          {/* Academic Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/20 to-background pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/30 via-transparent to-background/30 pointer-events-none" />
          <div className="absolute inset-0 bg-zinc-950/10 backdrop-grayscale-[10%] pointer-events-none" />
          
          {/* Slanted Accent Line (DBS Style) */}
          <div className="absolute bottom-0 left-0 w-full h-[120px] bg-background [clip-path:polygon(0_100%,100%_100%,100%_40%)] z-10 pointer-events-none" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10 text-center space-y-12">
          {/* Floating Decorative Elements (Spark Particles) */}
          <div className="absolute top-0 left-10 w-24 h-24 bg-emerald-500/20 rounded-full blur-2xl animate-bounce duration-[3s] pointer-events-none" />
          <div className="absolute bottom-20 right-20 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl animate-pulse pointer-events-none" />
          
          {/* Badge (Spark style) */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-emerald-400 text-[11px] font-black uppercase tracking-[0.3em] shadow-2xl"
          >
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
            <Sparkles size={14} /> Penerimaan Mahasiswa Baru 2026/2027
          </motion.div>

          {/* Heading & Text - With text shadow for readability */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="space-y-6"
          >
            <h1 className="text-6xl md:text-8xl font-bold tracking-tight leading-[1.1] text-white drop-shadow-[0_8px_40px_rgba(0,0,0,0.3)]">
              Gapai Masa Depan <br />
              <span className="text-emerald-400 italic">Akademik</span> yang Cemerlang
            </h1>
            <p className="max-w-3xl mx-auto text-white/90 text-sm md:text-xl font-normal leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.3)] px-4">
              Membentuk intelektual muslim yang unggul dalam riset, <br className="hidden md:block" /> inovasi, dan berintegritas untuk kemajuan peradaban.
            </p>
          </motion.div>

          {/* Action Buttons */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4"
          >
            <Link href="/auth/sign-up">
              <Button size="lg" className="h-16 px-12 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-base font-bold uppercase tracking-widest shadow-2xl shadow-emerald-600/20 transition-all hover:scale-105 active:scale-95 group">
                Daftar Sekarang <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="#alur">
              <Button variant="outline" size="lg" className="h-16 px-12 rounded-xl text-base font-bold uppercase tracking-widest transition-all bg-white/10 hover:bg-white/20 border-white/20 text-white backdrop-blur-md">
                Alur Seleksi
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 3. MODERN TIMELINE SECTION (ACETERNITY STYLE) */}
      <section id="alur" className="py-32 bg-background relative overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-4 mb-24">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-500/20"
            >
              Agenda Utama
            </motion.div>
            <h3 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
              Timeline <span className="text-emerald-600 italic font-medium">Pendaftaran.</span>
            </h3>
            <p className="text-muted-foreground text-sm font-medium uppercase tracking-widest pt-4">Gelombang I - Tahun Akademik 2026/2027</p>
          </div>

          <div className="max-w-5xl mx-auto relative">
            {/* The Vertical Line */}
            <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-[1px] bg-emerald-500/20 md:-translate-x-1/2 overflow-hidden">
               <motion.div 
                initial={{ height: 0 }}
                whileInView={{ height: "100%" }}
                viewport={{ once: false, amount: 0.1 }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
                className="w-full bg-gradient-to-b from-transparent via-emerald-500 to-transparent origin-top shadow-[0_0_15px_rgba(16,185,129,0.5)]"
               />
            </div>

            <div className="space-y-24 md:space-y-32 relative">
              {[
                { 
                  date: "01 Mar - 30 Mei 2026", 
                  title: "Pendaftaran Online", 
                  desc: "Pembuatan akun pendaftar, pengisian biodata lengkap, dan unggah dokumen persyaratan (Ijazah, Transkrip, KTP) melalui portal.",
                  icon: <FileText size={20} />,
                  side: "left"
                },
                { 
                  date: "01 - 04 Juni 2026", 
                  title: "Verifikasi Berkas", 
                  desc: "Tahap seleksi administrasi oleh tim Program Studi untuk memastikan kesesuaian latar belakang akademik pendaftar.",
                  icon: <ShieldCheck size={20} />,
                  side: "right"
                },
                { 
                  date: "05 - 07 Juni 2026", 
                  title: "Ujian Seleksi", 
                  desc: "Pelaksanaan tes berbasis komputer (CBT) dan wawancara mendalam dengan profesor bidang peminatan terkait.",
                  icon: <School size={20} />,
                  side: "left"
                },
                { 
                  date: "15 Juni 2026", 
                  title: "Pengumuman Hasil", 
                  desc: "Penetapan kelulusan mahasiswa baru yang dapat diakses langsung melalui dashboard personal pendaftar.",
                  icon: <Sparkles size={20} />,
                  side: "right"
                }
              ].map((item, i) => (
                <div key={i} className="relative flex flex-col md:flex-row items-start md:items-center">
                  
                  {/* Point on the line */}
                  <div className="absolute left-8 md:left-1/2 w-4 h-4 bg-background border-4 border-emerald-500 rounded-full md:-translate-x-1/2 shadow-[0_0_10px_rgba(16,185,129,0.5)] z-20" />

                  {/* Date Label (Mobile: under title, Desktop: opposite side) */}
                  <div className={`pl-20 md:pl-0 md:w-1/2 flex ${item.side === 'left' ? 'md:justify-end md:pr-16 order-2 md:order-1' : 'md:justify-start md:pl-16 order-2'}`}>
                    <motion.div
                      initial={{ opacity: 0, x: item.side === 'left' ? -20 : 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      className="space-y-2"
                    >
                      <span className="inline-block px-3 py-1 rounded-lg bg-muted text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-border">
                        {item.date}
                      </span>
                      <h4 className="text-2xl font-bold tracking-tight text-foreground">{item.title}</h4>
                      <p className="text-muted-foreground text-xs md:text-sm font-medium leading-relaxed max-w-sm">
                        {item.desc}
                      </p>
                    </motion.div>
                  </div>

                  {/* Empty Spacer or Icon on Desktop */}
                  <div className="hidden md:flex md:w-1/2 items-center justify-center pointer-events-none opacity-10">
                    <div className="w-16 h-16 rounded-full border-2 border-dashed border-emerald-500/30 flex items-center justify-center scale-[2]">
                       {item.icon}
                    </div>
                  </div>

                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Requirements Fast Check */}
        <div className="container mx-auto px-6 mt-32 relative z-10">
           <div className="max-w-5xl mx-auto p-12 rounded-[3rem] bg-emerald-600/10 dark:bg-emerald-400/5 backdrop-blur-xl border border-emerald-500/20 flex flex-col md:flex-row items-center justify-between gap-12 shadow-2xl">
              <div className="space-y-4 text-center md:text-left">
                <h4 className="text-3xl font-black uppercase tracking-tighter leading-none">Siapkan Berkas Anda Sekarang.</h4>
                <p className="text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-widest">Syarat Minimal: Ijazah, Transkrip, & Proposal Tesis.</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                 <Button className="h-14 px-8 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl shadow-emerald-600/20">
                   Download Panduan
                 </Button>
                 <Button variant="outline" className="h-14 px-8 border-emerald-500/30 hover:bg-emerald-500/10 font-black uppercase tracking-widest rounded-2xl transition-all">
                   Cek Persyaratan
                 </Button>
              </div>
           </div>
        </div>
      </section>

      {/* 4. PROGRAM STUDI SECTION - ADDED BACK */}
      <section id="program" className="py-24 bg-background relative">
        <div className="container mx-auto px-6">
           <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-16">
              <div className="max-w-2xl space-y-4">
                <h2 className="text-xs font-bold text-emerald-600 uppercase tracking-[0.25em]">Pilihan Masa Depan</h2>
                <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-snug">Program Studi <br /> Pascasarjana Unggul.</h3>
              </div>
              <div className="hidden md:block">
                 <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest border-l-2 border-emerald-500 pl-4 py-2">
                    Akreditasi Institusi: UNGGUL <br /> Kualitas Akademik Terjamin
                 </p>
              </div>
           </div>

           <div className="grid md:grid-cols-2 gap-8">
              {/* MAGISTER */}
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="group relative p-12 rounded-[2rem] bg-card/40 backdrop-blur-md border border-emerald-500/10 hover:border-emerald-500/30 transition-all duration-500 overflow-hidden"
              >
                 <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                    <GraduationCap size={120} />
                 </div>
                 <div className="relative z-10 space-y-8">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20">
                       Jenjang S2
                    </div>
                    <h4 className="text-4xl font-extrabold tracking-tight">Program Magister</h4>
                    <div className="grid gap-3 pt-4">
                       {[
                         "Pendidikan Agama Islam", "Pendidikan Bahasa Arab", 
                         "Hukum Keluarga Islam", "Ekonomi Syariah", "Pendidikan Guru MI"
                       ].map(prodi => (
                         <div key={prodi} className="flex items-center gap-3 p-4 rounded-xl bg-muted/20 border border-transparent hover:border-emerald-500/20 hover:bg-emerald-500/5 transition-all cursor-default">
                            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                            <span className="text-sm font-bold text-foreground/80 lowercase first-letter:uppercase tracking-tight">{prodi}</span>
                         </div>
                       ))}
                    </div>
                 </div>
              </motion.div>

              {/* DOKTOR */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="group relative p-12 rounded-[3rem] bg-emerald-950 text-white overflow-hidden shadow-2xl shadow-emerald-900/40"
              >
                 <div className="absolute top-0 right-0 p-8 opacity-5">
                    <School size={120} />
                 </div>
                 <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-emerald-500/20 blur-[100px] rounded-full group-hover:bg-emerald-500/30 transition-all duration-700" />
                 <div className="relative z-10 space-y-8">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest">
                       Jenjang S3
                    </div>
                    <h4 className="text-3xl font-bold tracking-tight">Program Doktor</h4>
                    <div className="grid gap-3 pt-4">
                       {[
                        "Pendidikan Agama Islam", "Studi Islam", "Ilmu Syariah"
                       ].map(prodi => (
                         <div key={prodi} className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 hover:bg-white/10 hover:translate-x-2 transition-all cursor-default">
                            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                            <span className="text-sm font-bold text-white/80 lowercase first-letter:uppercase tracking-tight">{prodi}</span>
                         </div>
                       ))}
                    </div>
                    <div className="pt-8 opacity-40">
                       <p className="text-[10px] font-bold uppercase tracking-[0.2em]">Fokus Riset & Integrasi Ilmu</p>
                    </div>
                 </div>
              </motion.div>
           </div>
        </div>
      </section>

      {/* 4. MODAL CTA SECTION */}
      <section className="py-24 bg-background relative overflow-hidden">
        <div className="container mx-auto px-6">
           <div className="bg-emerald-950 p-12 md:p-20 rounded-[3rem] text-center relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.1),transparent)]" />
              <div className="relative z-10 space-y-10">
                <h2 className="text-4xl md:text-7xl font-black text-white tracking-tighter uppercase max-w-4xl mx-auto leading-none">
                  Siap Menjadi Bagian dari <span className="text-emerald-400">Perubahan?</span>
                </h2>
                <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                  <Link href="/auth/sign-up">
                    <Button size="lg" className="h-16 px-12 bg-white text-emerald-950 hover:bg-emerald-50 font-black text-sm uppercase tracking-widest rounded-full shadow-2xl transition-all hover:scale-105 active:scale-95">
                      Daftar Sekarang <ArrowUpRight className="ml-2" />
                    </Button>
                  </Link>
                  <Link href="#kontak" className="text-sm font-bold text-white/60 hover:text-white transition-colors uppercase tracking-[0.2em] border-b border-white/20 pb-1">
                    Hubungi Admission
                  </Link>
                </div>
              </div>
           </div>
        </div>
      </section>

      {/* 5. FOOTER - DYNAMIC THEME SUPPORT */}
      <footer className="relative py-24 bg-zinc-50 dark:bg-black border-t border-border dark:border-white/5 overflow-hidden transition-colors duration-500">
        {/* Footer Background Glow - Adjusted for visibility in both modes */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-emerald-500/[0.03] dark:bg-emerald-500/5 blur-[150px] rounded-full pointer-events-none" />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
            <div className="md:col-span-2 space-y-8">
              <Link href="/" className="flex items-center gap-4 group">
                <div className="relative p-2 bg-white dark:bg-zinc-900 border border-border rounded-xl shadow-lg group-hover:scale-105 transition-transform duration-500">
                  <Image src="/Logo-UIN.png" alt="Logo" width={48} height={48} className="h-10 w-auto" />
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-black tracking-tighter text-foreground">PASCASARJANA</span>
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-500 tracking-[0.2em] uppercase">UIN KH. Abdurrahman Wahid</span>
                </div>
              </Link>
              <p className="text-muted-foreground text-sm max-w-sm leading-relaxed font-medium">
                Pusat Keunggulan Akademik dan Riset Integratif. <br />
                Jl. Kusuma Bangsa No.9, Kota Pekalongan, <br />
                Jawa Tengah 51141.
              </p>
            </div>
            
            <div className="space-y-8">
              <h5 className="text-xs font-black uppercase tracking-[0.2em] text-foreground border-l-2 border-emerald-500 pl-4">Akses Cepat</h5>
              <ul className="space-y-4">
                {["Program Studi", "Alur Seleksi", "Pusat Bantuan"].map(l => (
                  <li key={l}>
                    <Link href="#" className="text-xs font-bold text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-400 transition-all uppercase tracking-widest flex items-center gap-2 group">
                      <div className="w-1 h-1 bg-border dark:bg-zinc-800 rounded-full group-hover:bg-emerald-500 transition-colors" />
                      {l}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/check-result" className="text-xs font-bold text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-400 transition-all uppercase tracking-widest flex items-center gap-2 group">
                    <div className="w-1 h-1 bg-border dark:bg-zinc-800 rounded-full group-hover:bg-emerald-500 transition-colors" />
                    Cek Kelulusan
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-8">
              <h5 className="text-xs font-black uppercase tracking-[0.2em] text-foreground border-l-2 border-emerald-500 pl-4">Sistem Portal</h5>
              <Link href="/auth/login" className="inline-flex items-center gap-3 group text-xs font-black text-white uppercase tracking-widest bg-emerald-600 px-6 py-3 rounded-xl hover:bg-emerald-500 transition-all shadow-xl shadow-emerald-600/20 dark:shadow-emerald-900/40">
                Masuk Sisfo <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          <div className="pt-12 border-t border-border dark:border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em]">
              © 2026 PMB PASCASARJANA — UIN GUS DUR.
            </div>
            <div className="flex gap-10 items-center text-[10px] font-black text-muted-foreground uppercase tracking-widest">
              <Link href="#" className="hover:text-foreground transition-colors underline-offset-4 hover:underline">Privacy</Link>
              <Link href="#" className="hover:text-foreground transition-colors underline-offset-4 hover:underline">Terms</Link>
              <Link href="#" className="hover:text-foreground transition-colors underline-offset-4 hover:underline">Cookies</Link>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
