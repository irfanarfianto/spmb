"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus, ShieldAlert, CheckCircle2 } from "lucide-react";

export function CreateUserForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const fullName = formData.get("fullName") as string;
    const password = formData.get("password") as string;
    const role = formData.get("role") as string;

    try {
      // We will perform the actual fetch to a server action or API route
      const response = await fetch("/api/admin/create-user", {
        method: "POST",
        body: JSON.stringify({ email, fullName, password, role }),
        headers: { "Content-Type": "application/json" },
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.error || "Gagal membuat akun");

      setSuccess(`Akun ${role.toUpperCase()} berhasil dibuat untuk ${email}`);
      (e.target as HTMLFormElement).reset();
      
      // Refresh the page to show latest data in the table
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan tidak dikenal");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-2 bg-card/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserPlus className="text-emerald-600 dark:text-emerald-400" /> Tambah User Baru
        </CardTitle>
        <CardDescription>
          Super Admin dapat membuat akun Admin atau Staf Prodi langsung dari sini.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="fullName">Nama Lengkap</Label>
            <Input id="fullName" name="fullName" required placeholder="Contoh: Ahmad Admin" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email Login</Label>
            <Input id="email" name="email" type="email" required placeholder="admin@example.com" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">PIN / Password (Min 6 Karakter)</Label>
            <Input id="password" name="password" type="password" required placeholder="******" />
          </div>
          <div className="grid gap-2">
            <Label>Role Akses</Label>
            <Select name="role" defaultValue="admin">
              <SelectTrigger>
                <SelectValue placeholder="Pilih Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Administrator (Pusat)</SelectItem>
                <SelectItem value="department">Staf Prodi (Verifikator)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-xs font-bold rounded-lg flex items-center gap-2">
              <ShieldAlert size={16} /> {error}
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg flex items-center gap-2">
              <CheckCircle2 size={16} /> {success}
            </div>
          )}

          <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
            {loading ? <Loader2 className="animate-spin mr-2" /> : <UserPlus className="mr-2" size={18} />}
            BUAT AKUN SEKARANG
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
