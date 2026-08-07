import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

const sj = (v: string) => { let x = v; while (x.length > 0 && x.charCodeAt(0) === 0xFEFF) x = x.slice(1); return x.trim(); };

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    const { error: dbError } = await supabaseAdmin.from("otps").insert({
      email,
      otp,
      expires_at: expiresAt,
      used: false,
    });

    if (dbError) {
      console.error("Failed to store OTP:", dbError);
      return NextResponse.json({ error: "Failed to send OTP" }, { status: 500 });
    }

    const serviceId = sj(process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? "");
    const templateId = sj(process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? "");
    const publicKey = sj(process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "");
    const privateKey = sj(process.env.EMAILJS_PRIVATE_KEY ?? "");

    const emailRes = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        accessToken: privateKey,
        template_params: {
          to_name: email.split("@")[0],
          email,
          otp_code: otp,
          message: `Your OrbitDine verification code is ${otp}. It expires in 15 minutes.`,
          time: new Date().toLocaleTimeString(),
        },
      }),
    });

    if (!emailRes.ok) {
      console.error("EmailJS error:", await emailRes.text());
      return NextResponse.json({ error: "Email delivery failed" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("send-otp error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
