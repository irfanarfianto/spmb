"use client";

import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Settings2, ShieldAlert, Save } from "lucide-react";
import { toast } from "sonner";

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
    <div className="grid md:grid-cols-2 gap-6">
      <Card className={settings.maintenance_mode ? "border-red-500 bg-red-50/10" : "border-emerald-100 bg-emerald-50/10"}>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Settings2 size={20} /> Kontrol Pendaftaran
          </CardTitle>
          <CardDescription>Aktifkan atau matikan akses pendaftaran mahasiswa baru.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-white border rounded-xl shadow-sm">
            <div className="space-y-0.5">
              <Label className="text-base font-bold">Status Pendaftaran</Label>
              <p className="text-xs text-muted-foreground">
                {settings.is_registration_open ? "Pendaftaran sedang dibukal" : "Pendaftaran ditutup sementara"}
              </p>
            </div>
            <Switch 
              checked={settings.is_registration_open} 
              onCheckedChange={() => toggleSetting('is_registration_open')}
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-white border rounded-xl shadow-sm">
             <div className="space-y-0.5 text-red-700">
                <Label className="text-base font-bold flex items-center gap-1">
                  <ShieldAlert size={16} /> Maintenance Mode
                </Label>
                <p className="text-xs text-red-500/70">Kunci seluruh akses aplikasi.</p>
             </div>
             <Switch 
               checked={settings.maintenance_mode} 
               onCheckedChange={() => toggleSetting('maintenance_mode')}
             />
          </div>

          <Button 
            onClick={handleSave} 
            disabled={loading}
            className="w-full bg-zinc-900 hover:bg-black font-bold h-12 rounded-xl"
          >
            {loading ? "Menyimpan..." : <><Save size={18} className="mr-2" /> SIMPAN PERUBAHAN</>}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Informasi Tambahan</CardTitle>
          <CardDescription>Dampak dari perubahan pengaturan global.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-4">
           <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 italic">
              &quot;Menyalakan Maintenance Mode akan menghentikan seluruh aktivitas pendaftaran. Pastikan Anda melakukan backup data sebelum pemeliharaan rutin.&quot;
           </div>
           <ul className="list-disc pl-5 space-y-2">
              <li>Pendaftar tidak bisa membuat akun jika pendaftaran ditutup.</li>
              <li>Staf prodi masih bisa melakukan verifikasi meskipun pendaftaran ditutup.</li>
              <li>Pengaturan ini berlaku secara real-time ke seluruh sistem.</li>
           </ul>
        </CardContent>
      </Card>
    </div>
  );
}
