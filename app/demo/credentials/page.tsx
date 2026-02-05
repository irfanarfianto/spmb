"use client";

import React from "react";
import { motion } from "framer-motion";
import { 
  Key, 
  Mail, 
  ShieldCheck, 
  User, 
  Copy, 
  Check, 
  Lock, 
  ExternalLink,
  Users,
  Building2,
  GraduationCap
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { 
    Card, 
    CardContent, 
    CardDescription, 
    CardHeader, 
    CardTitle 
} from "@/components/ui/card";
import Link from "next/link";

const credentials = [
  {
    role: "Super Admin",
    email: "ica_admin@gmail.com",
    password: "password123",
    name: "Ica Admin",
    icon: <ShieldCheck className="w-6 h-6" />,
    color: "from-purple-500 to-indigo-600",
    description: "Akses penuh ke semua fitur dan manajemen user."
  },
  {
    role: "Administrator",
    email: "anton_admin@gmail.com",
    password: "password123",
    name: "Anton Admin",
    icon: <Users className="w-6 h-6" />,
    color: "from-blue-500 to-cyan-600",
    description: "Pengelola pendaftaran dan verifikasi berkas."
  },
  {
    role: "Department",
    email: "ahmad_staf@gmail.com",
    password: "password123",
    name: "ahmad",
    icon: <Building2 className="w-6 h-6" />,
    color: "from-emerald-500 to-teal-600",
    description: "Akses khusus departemen untuk monitoring pendaftar."
  },
  {
    role: "Applicant",
    email: "test_baru_999@example.com",
    password: "password123",
    name: "Test Pendaftar Baru",
    icon: <GraduationCap className="w-6 h-6" />,
    color: "from-amber-500 to-orange-600",
    description: "Simulasi pendaftar untuk alur registrasi & ujian."
  }
];

export default function CredentialsDemoPage() {
  const [copied, setCopied] = React.useState<string | null>(null);

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(`${text}-${type}`);
    toast.success(`${type} berhasil disalin!`);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6 md:p-12 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20 overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-purple-500 rounded-full blur-[120px]" />
        <div className="absolute top-[40%] -right-[10%] w-[30%] h-[50%] bg-blue-500 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="mb-10 text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl md:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 mb-2">
              Credential Access Panel
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-lg max-w-2xl mx-auto">
              Gunakan akun-akun di bawah ini untuk menguji fungsionalitas aplikasi berdasarkan hak akses masing-masing.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="flex justify-center gap-4 pt-4"
          >
            <Link href="/sign-in">
              <Button size="lg" className="rounded-full px-8 shadow-lg transition-transform hover:scale-105 active:scale-95">
                Ke Halaman Login <ExternalLink className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {credentials.map((cred, index) => (
            <motion.div
              key={cred.email}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index, duration: 0.4 }}
            >
              <Card className="h-full border-none shadow-xl bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl group hover:shadow-2xl hover:bg-white dark:hover:bg-slate-900 transition-all duration-300 ring-1 ring-slate-200 dark:ring-slate-800">
                <CardHeader className="relative pb-0">
                  <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity`}>
                    {cred.icon}
                  </div>
                  <div className={`w-fit p-3 rounded-2xl bg-gradient-to-br ${cred.color} text-white mb-4 shadow-md`}>
                    {cred.icon}
                  </div>
                  <CardTitle className="flex items-center gap-2">
                    <span className="text-xs uppercase tracking-widest font-bold text-slate-400 dark:text-slate-500">
                      {cred.role}
                    </span>
                  </CardTitle>
                  <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                    {cred.name}
                  </div>
                  <CardDescription className="min-h-[40px] mt-2">
                    {cred.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  {/* Email Field */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400 ml-1">Email</label>
                    <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 transition-colors group-hover:border-slate-300 dark:group-hover:border-slate-600">
                      <Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <span className="text-sm font-mono truncate flex-1">{cred.email}</span>
                      <button 
                        onClick={() => copyToClipboard(cred.email, "Email")}
                        className="p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-all"
                      >
                        {copied === `${cred.email}-Email` ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Password Field */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400 ml-1">Password</label>
                    <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 transition-colors group-hover:border-slate-300 dark:group-hover:border-slate-600">
                      <Lock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <span className="text-sm font-mono flex-1">{cred.password}</span>
                      <button 
                        onClick={() => copyToClipboard(cred.password, "Password")}
                        className="p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-all"
                      >
                        {copied === `${cred.password}-Password` ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-16 p-6 rounded-3xl bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/20 text-center"
        >
          <div className="flex justify-center mb-3">
            <Key className="w-8 h-8 text-amber-500" />
          </div>
          <p className="text-amber-800 dark:text-amber-300 font-medium">
            Penting: Gunakan informasi ini hanya untuk keperluan demo. Segera hapus halaman ini atau proteksi aksesnya sebelum aplikasi dipublish secara luas.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
