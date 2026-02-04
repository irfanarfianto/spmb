import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const settings = await request.json();
    const supabase = createAdminClient();

    // Loop through settings and update site_settings table
    for (const [key, value] of Object.entries(settings)) {
      const { error } = await supabase
        .from("settings")
        .upsert({ key, value: JSON.stringify(value) });
      
      if (error) throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memperbarui pengaturan";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
