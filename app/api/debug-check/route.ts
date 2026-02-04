import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not logged in" });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, date_of_birth")
    .eq("id", user.id)
    .single();

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("enrollment_number, status")
    .eq("user_id", user.id)
    .single();

  return NextResponse.json({
    user_id: user.id,
    profile,
    enrollment,
    expected_dob_format: profile?.date_of_birth // This is what DB has
  });
}
