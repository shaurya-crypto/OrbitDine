import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: NextRequest) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json({ error: "Email and OTP required" }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from("otps")
      .select("*")
      .eq("email", email)
      .eq("otp", otp)
      .eq("used", false)
      .gte("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 400 });
    }

    const { error: updateError } = await supabaseAdmin
      .from("otps")
      .update({ used: true })
      .eq("id", data.id);

    if (updateError) {
      console.error("Failed to mark OTP used:", updateError);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("verify-otp error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
