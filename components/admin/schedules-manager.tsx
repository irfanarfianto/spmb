"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Loader2, Plus, Timer, MapPin, Users } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// ... existing interfaces ...
interface Schedule {
  id: number;
  exam_date: string;
  session_type: string;
  room_name: string;
  quota: number;
  filled: number;
  start_time: string;
  end_time: string;
  session_name: string;
}

export function SchedulesManager() {
  const [loading, setLoading] = useState(true);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [saving, setSaving] = useState(false);
  
  const [form, setForm] = useState({
    date: undefined as Date | undefined, // Changed to Date object
    sessionType: "session_1",
    room: "",
    quota: 20
  });

  const supabase = createClient();

  const loadSchedules = useCallback(async () => {
    const { data } = await supabase.from("exam_schedules").select("*").order("exam_date");
    if (data) setSchedules(data as Schedule[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => { loadSchedules(); }, [loadSchedules]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.date) return; // Validation
    setSaving(true);
    
    const startTime = form.sessionType === "session_1" ? "08:00:00" : "13:00:00";
    const endTime = form.sessionType === "session_1" ? "10:00:00" : "15:00:00";
    const sessionName = `Sesi ${form.sessionType === "session_1" ? "Pagi" : "Siang"} - ${form.room}`;

    await supabase.from("exam_schedules").insert({
      exam_date: format(form.date, "yyyy-MM-dd"), // Format date for DB
      session_type: form.sessionType,
      room_name: form.room,
      quota: form.quota,
      start_time: startTime,
      end_time: endTime,
      session_name: sessionName
    });

    setForm({ date: undefined, sessionType: "session_1", room: "", quota: 20 });
    loadSchedules();
    setSaving(false);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-3">
        {/* Form Add */}
        <div className="bg-card p-6 rounded-2xl border shadow-sm h-fit">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Plus className="text-primary" /> Create New Session
          </h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="space-y-2 flex flex-col">
              <Label>Exam Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !form.date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {form.date ? format(form.date, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={form.date}
                    onSelect={(d) => setForm({ ...form, date: d })}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Session Time</Label>
              <Select value={form.sessionType} onValueChange={(v) => setForm({...form, sessionType: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="session_1">Session 1 (08:00 - 10:00)</SelectItem>
                  <SelectItem value="session_2">Session 2 (13:00 - 15:00)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Room Name</Label>
              <Input placeholder="e.g. Lab Komputer 1" value={form.room} onChange={(e) => setForm({...form, room: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <Label>Max Quota</Label>
              <Input type="number" value={form.quota} onChange={(e) => setForm({...form, quota: parseInt(e.target.value)})} required />
            </div>
            <Button className="w-full" disabled={saving}>
              {saving ? <Loader2 className="animate-spin" /> : "Add Session"}
            </Button>
          </form>
        </div>

        {/* Table List */}
        <div className="lg:col-span-2 bg-card rounded-2xl border shadow-sm overflow-hidden">
          <div className="p-6 border-b bg-muted/30">
             <h3 className="font-bold">Scheduled Sessions</h3>
             <p className="text-xs text-muted-foreground">Manage exam dates, times, and room quotas.</p>
          </div>
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Session</TableHead>
                <TableHead>Room</TableHead>
                <TableHead>Quota</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? <TableRow><TableCell colSpan={4} className="text-center py-12"><Loader2 className="animate-spin mx-auto text-emerald-600" /></TableCell></TableRow> : 
               schedules.length === 0 ? <TableRow><TableCell colSpan={4} className="text-center py-12 text-muted-foreground italic">No schedules created yet.</TableCell></TableRow> :
               schedules.map((s) => (
                <TableRow key={s.id} className="hover:bg-muted/50">
                  <TableCell className="font-medium">{new Date(s.exam_date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Timer size={14} className="text-muted-foreground" />
                      {s.session_type === 'session_1' ? 'Pagi (08:00)' : 'Siang (13:00)'}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-muted-foreground" />
                      {s.room_name}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Users size={14} className="text-muted-foreground" />
                      {s.filled}/{s.quota}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
  );
}
