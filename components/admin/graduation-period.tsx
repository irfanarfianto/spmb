"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Loader2, ShieldCheck, Info } from "lucide-react";
import { cn } from "@/lib/utils";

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
    <div className={cn(
      "p-6 rounded-[2rem] border-2 transition-all duration-500 shadow-sm",
      published 
        ? "bg-emerald-500/5 border-emerald-500/20 shadow-emerald-500/5" 
        : "bg-card border-border shadow-black/5"
    )}>
      <div className="flex items-center justify-between gap-6 mb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Label className="text-xl font-black uppercase tracking-tight text-foreground">Hasil Kelulusan</Label>
            {published && (
              <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[9px] font-black uppercase tracking-widest animate-pulse">
                <div className="w-1 h-1 rounded-full bg-emerald-500" /> Live
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground font-medium leading-relaxed max-w-md">
            Aktifkan fitur ini untuk mengizinkan pendaftar mengecek status kelulusan mereka melalui portal pengumuman secara mandiri.
          </p>
        </div>
        <div className="shrink-0 flex items-center gap-4">
          {saving && <Loader2 size={16} className="animate-spin text-emerald-500" />}
          <Switch 
            checked={published} 
            onCheckedChange={handleToggle} 
            disabled={saving}
            className="data-[state=checked]:bg-emerald-500 h-7 w-12"
          />
        </div>
      </div>

      <div className={cn(
        "p-5 rounded-2xl border flex items-start gap-4 transition-all duration-300",
        published 
          ? "bg-white/80 dark:bg-emerald-950/20 border-emerald-500/30 shadow-inner" 
          : "bg-muted/50 border-border"
      )}>
        <div className={cn(
          "p-2 rounded-xl shrink-0 transition-colors",
          published 
            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" 
            : "bg-muted text-muted-foreground"
        )}>
           {published ? <ShieldCheck size={20} /> : <Info size={20} />}
        </div>
        <div className="space-y-1">
           <h4 className={cn(
             "text-[10px] font-black uppercase tracking-[0.2em]",
             published ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
           )}>
             {published ? "Sistem Aktif" : "Sistem Nonaktif"}
           </h4>
           <p className={cn(
             "text-sm font-medium leading-relaxed",
             published ? "text-emerald-900 dark:text-emerald-100" : "text-muted-foreground/80"
           )}>
             {published 
               ? "Sistem sekarang dalam periode kelulusan. Pendaftar dapat mengecek hasil seleksi." 
               : "Hasil kelulusan masih disembunyikan dari publik. Pendaftar belum dapat melihat status seleksi."}
           </p>
        </div>
      </div>
    </div>
  );
}
