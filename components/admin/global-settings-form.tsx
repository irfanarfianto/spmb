"use client";

import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Settings2, ShieldAlert, Save } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface SettingsState {
  is_registration_open: boolean;
  maintenance_mode: boolean;
}

export function GlobalSettingsForm({ initialSettings }: { initialSettings: SettingsState }) {
  const [settings, setSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(false);

  const toggleSetting = (key: keyof SettingsState) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // Kita panggil API route untuk update settings
      const response = await fetch("/api/admin/settings", {
        method: "POST",
        body: JSON.stringify(settings),
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) throw new Error("Gagal menyimpan pengaturan");
      
      toast.success("Pengaturan sistem berhasil diperbarui!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan pengaturan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <Card className={cn(
        "border-2 transition-all duration-300",
        settings.maintenance_mode 
          ? "border-red-500/50 bg-red-500/5 dark:bg-red-500/10" 
          : "border-emerald-500/20 bg-emerald-500/5 dark:bg-emerald-500/10"
      )}>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-3">
            <Settings2 className={cn(
              "transition-colors",
              settings.maintenance_mode ? "text-red-500" : "text-emerald-500"
            )} size={24} /> 
            Kontrol Pendaftaran
          </CardTitle>
          <CardDescription>Aktifkan atau matikan akses pendaftaran mahasiswa baru secara global.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-5 bg-card border rounded-2xl shadow-sm hover:border-foreground/10 transition-colors">
            <div className="space-y-1">
              <Label className="text-base font-bold">Status Pendaftaran</Label>
              <p className="text-xs text-muted-foreground font-medium">
                {settings.is_registration_open 
                  ? "✓ Pendaftaran sedang dibuka untuk umum" 
                  : "✕ Pendaftaran ditutup sementara"}
              </p>
            </div>
            <Switch 
              checked={settings.is_registration_open} 
              onCheckedChange={() => toggleSetting('is_registration_open')}
              className="data-[state=checked]:bg-emerald-500"
            />
          </div>

          <div className={cn(
            "flex items-center justify-between p-5 border rounded-2xl shadow-sm transition-all",
            settings.maintenance_mode 
              ? "bg-red-500/10 border-red-500/30" 
              : "bg-card border-border"
          )}>
             <div className="space-y-1">
                <Label className={cn(
                  "text-base font-bold flex items-center gap-2",
                  settings.maintenance_mode ? "text-red-600 dark:text-red-400" : "text-foreground"
                )}>
                  <ShieldAlert size={18} /> Maintenance Mode
                </Label>
                <p className="text-xs text-muted-foreground font-medium">Kunci seluruh akses aplikasi untuk pemeliharaan.</p>
             </div>
             <Switch 
               checked={settings.maintenance_mode} 
               onCheckedChange={() => toggleSetting('maintenance_mode')}
               className="data-[state=checked]:bg-red-500"
             />
          </div>

          <Button 
            onClick={handleSave} 
            disabled={loading}
            className={cn(
              "w-full font-bold h-14 rounded-2xl shadow-lg transition-all active:scale-[0.98]",
              settings.maintenance_mode
                ? "bg-red-600 hover:bg-red-700 text-white shadow-red-600/20"
                : "bg-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 shadow-zinc-900/20 dark:shadow-zinc-100/10"
            )}
          >
            {loading ? "Menyimpan..." : <><Save size={20} className="mr-2" /> SIMPAN PERUBAHAN SISTEM</>}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-2 bg-muted/30">
        <CardHeader>
          <CardTitle className="text-xl">Informasi Penting</CardTitle>
          <CardDescription>Dampak dari perubahan pengaturan global.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm space-y-6">
           <div className="p-5 bg-card rounded-2xl border border-border italic shadow-sm leading-relaxed text-muted-foreground">
              &quot;Menyalakan **Maintenance Mode** akan menghentikan seluruh aktivitas pendaftaran bagi calon mahasiswa. Pastikan Anda telah melakukan backup database sebelum melakukan pemeliharaan rutin.&quot;
           </div>
           
           <div className="space-y-4">
             <h4 className="font-bold text-xs uppercase tracking-widest text-muted-foreground/70">Aturan Sistem:</h4>
             <ul className="space-y-3">
                {[
                  "Pendaftar tidak bisa membuat akun atau login jika pendaftaran ditutup.",
                  "Staf program studi masih memiliki akses terbatas untuk verifikasi data.",
                  "Pengaturan ini bersifat instan dan berdampak ke seluruh node server."
                ].map((text, i) => (
                  <li key={i} className="flex gap-3 text-sm font-medium">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    <span>{text}</span>
                  </li>
                ))}
             </ul>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
