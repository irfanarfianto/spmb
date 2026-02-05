import SharedDashboardLayout from "@/components/dashboard/shared-layout";
import { createClient } from "@/lib/supabase/server";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { Info, Clock } from "lucide-react";

export default async function SystemLogsPage() {
  const supabase = await createClient();
  
  // Ambil data log terbaru
  const { data: logs } = await supabase
    .from("system_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <SharedDashboardLayout role="super_admin" title="System Audit Logs">
      <div className="bg-card border rounded-2xl overflow-hidden shadow-sm">
        <div className="p-6 border-b bg-muted/30 flex items-center justify-between">
          <div>
            <h3 className="font-bold flex items-center gap-2">
              <Info className="text-muted-foreground" size={18} /> Rekam Jejak Digital
            </h3>
            <p className="text-xs text-muted-foreground">Memantau 50 aktivitas administrasi terakhir.</p>
          </div>
          <div className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-1 rounded font-bold uppercase tracking-wider border border-emerald-500/20">
            Auto-Records Enabled
          </div>
        </div>
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-[200px]">Waktu</TableHead>
              <TableHead>Pelaku (Admin)</TableHead>
              <TableHead>Tindakan</TableHead>
              <TableHead>Detail</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!logs || logs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-20 text-muted-foreground italic">
                  Belum ada aktivitas yang tercatat.
                </TableCell>
              </TableRow>
            ) : (
              logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-xs font-mono text-muted-foreground">
                    <span className="flex items-center gap-1">
                       <Clock size={12} className="text-emerald-500" /> {format(new Date(log.created_at), "dd/MM/yyyy HH:mm:ss")}
                    </span>
                  </TableCell>
                  <TableCell className="font-bold text-emerald-600 dark:text-emerald-400">{log.actor_name || "System"}</TableCell>
                  <TableCell>
                    <span className="px-2 py-0.5 bg-muted border text-[10px] font-bold rounded-full uppercase tracking-tighter text-foreground/80 lowercase first-letter:uppercase">
                      {log.action}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground leading-relaxed">{log.details}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </SharedDashboardLayout>
  );
}
