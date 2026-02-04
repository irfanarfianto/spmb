"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Loader2, ShieldCheck, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function GraduationPeriodToggle() {
  const [loading, setLoading] = useState(true);
  const [published, setPublished] = useState(false);
  const [saving, setSaving] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    async function getStatus() {
      const { data } = await supabase
        .from("settings")
        .select("value")
        .eq("key", "graduation_results_published")
        .single();
      
      if (data) setPublished(data.value === "true");
      setLoading(false);
    }
    getStatus();
  }, [supabase]);

  const handleToggle = async (checked: boolean) => {
    setSaving(true);
    await supabase
      .from("settings")
      .upsert({ key: "graduation_results_published", value: checked.toString() });
    
    setPublished(checked);
    setSaving(false);
  };

  if (loading) return <Loader2 className="animate-spin mx-auto" />;

  return (
    <div className="bg-card p-6 rounded-2xl border shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label className="text-lg font-bold">Hasil Kelulusan</Label>
          <p className="text-sm text-muted-foreground italic">
            Aktifkan untuk mengizinkan pendaftar mengecek kelulusan.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {saving && <Loader2 size={16} className="animate-spin text-primary" />}
          <Switch 
            checked={published} 
            onCheckedChange={handleToggle} 
            disabled={saving}
          />
        </div>
      </div>

      <Alert className={published ? "bg-green-50 border-green-200" : "bg-yellow-50 border-yellow-200"}>
        <div className="flex items-start gap-3">
          {published ? <ShieldCheck className="text-green-600 mt-1" /> : <Info className="text-yellow-600 mt-1" />}
          <AlertDescription className={published ? "text-green-800" : "text-yellow-800"}>
            {published 
              ? "Sistem sekarang dalam periode kelulusan. Pendaftar dapat mengecek hasil seleksi." 
              : "Hasil kelulusan masih disembunyikan dari publik."}
          </AlertDescription>
        </div>
      </Alert>
    </div>
  );
}
