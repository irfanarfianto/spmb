import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { email, password, fullName, role } = await request.json();

    const supabase = createAdminClient();

    // 1. Create user in auth.users using Admin API
    // This will NOT log in the current user out, and will not log the new user in.
    const { data: userData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email
      user_metadata: {
        full_name: fullName,
        role: role,
      },
    });

    if (authError) {
      console.error("Supabase Admin Error:", authError);
      return NextResponse.json({ 
        error: authError.message, 
        details: "Gagal membuat user di sistem autentikasi." 
      }, { status: 400 });
    }

    // 2. Profile is automatically created by the Database Trigger (handle_new_user)
    // We rely on that trigger reading the `user_metadata` we sent above.
    
    // Optional: Wait a bit or verify if needed, but for now we trust the trigger.

    return NextResponse.json({ 
      success: true, 
      user: userData.user 
    });

  } catch (error) {
    const message = error instanceof Error ? error.message : "Terjadi kesalahan internal";
    console.error("API Route Error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
