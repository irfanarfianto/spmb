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
        <div className="p-6 border-b bg-zinc-50/50 flex items-center justify-between">
          <div>
            <h3 className="font-bold flex items-center gap-2">
              <Info className="text-zinc-500" size={18} /> Rekam Jejak Digital
            </h3>
            <p className="text-xs text-muted-foreground">Memantau 50 aktivitas administrasi terakhir.</p>
          </div>
          <div className="text-[10px] bg-zinc-200 px-2 py-1 rounded font-bold text-zinc-600">
            AUTO-RECORDS ENABLED
          </div>
        </div>
        <Table>
          <TableHeader>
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
                       <Clock size={12} /> {format(new Date(log.created_at), "dd/MM/yyyy HH:mm:ss")}
                    </span>
                  </TableCell>
                  <TableCell className="font-bold text-emerald-900">{log.actor_name || "System"}</TableCell>
                  <TableCell>
                    <span className="px-2 py-0.5 bg-zinc-100 border text-[10px] font-bold rounded-full uppercase tracking-tighter">
                      {log.action}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{log.details}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </SharedDashboardLayout>
  );
}
