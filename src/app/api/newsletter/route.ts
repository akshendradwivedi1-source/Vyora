import { NextRequest, NextResponse } from "next/server";
import { newsletterSchema } from "@/lib/validation";
import { isSupabaseConfigured } from "@/lib/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDemoDb } from "@/lib/store/localDemoStore";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const source = parsed.data.source || "homepage";

    if (!isSupabaseConfigured()) {
      const db = getDemoDb();
      if (!db.subscribers.some((s) => s.email === email)) {
        db.subscribers.push({ email, source, createdAt: new Date().toISOString() });
      }
      return NextResponse.json({
        ok: true,
        mode: "demo",
        message: "Subscribed in demo mode! Connect Supabase to store live subscribers.",
      });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const { error } = await supabase
      .from("newsletter_subscribers")
      .upsert({ email, source }, { onConflict: "email" });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      mode: "supabase",
      message: "Welcome to VYORA! You're officially on the Drop List.",
    });
  } catch {
    return NextResponse.json({ error: "Failed to subscribe." }, { status: 500 });
  }
}
