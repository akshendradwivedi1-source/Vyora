import { NextRequest, NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation";
import { isSupabaseConfigured } from "@/lib/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDemoDb } from "@/lib/store/localDemoStore";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid message details." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      const db = getDemoDb();
      db.messages.push({
        id: `msg-${Date.now()}`,
        ...parsed.data,
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json({
        ok: true,
        mode: "demo",
        message: "Message logged in demo mode. Connect Supabase for persistent inbox.",
      });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const { error } = await supabase.from("contact_messages").insert(parsed.data);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      mode: "supabase",
      message: "Message received! We'll get back to you within 24 hours.",
    });
  } catch {
    return NextResponse.json({ error: "Failed to submit message." }, { status: 500 });
  }
}
