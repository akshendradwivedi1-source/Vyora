import { NextRequest, NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { isSupabaseConfigured } from "@/lib/config";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ wallpapers: [], mode: "local" });
  }

  const session = await checkServerSession();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ wallpapers: [], mode: "guest" });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ wallpapers: [], mode: "local" });
  }

  const { data, error } = await supabase
    .from("user_wallpapers")
    .select("*")
    .eq("user_id", session.userId);

  if (error) {
    return NextResponse.json({ wallpapers: [], mode: "local" });
  }

  return NextResponse.json({ wallpapers: data ?? [], mode: "supabase" });
}

export async function PUT(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: "local" });
  }

  const session = await checkServerSession();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ ok: true, mode: "guest" });
  }

  const body = await req.json();
  const scope = body.scope === "page" ? "page" : "global";
  const pagePath = scope === "global" ? "*" : String(body.pagePath || "/");
  const themeId = String(body.themeId || "vyora-signature");
  const settings = typeof body.settings === "object" && body.settings ? body.settings : {};

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: true, mode: "local" });
  }

  const { error } = await admin.from("user_wallpapers").upsert(
    {
      user_id: session.userId,
      scope,
      page_path: pagePath,
      theme_id: themeId,
      settings,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,scope,page_path" }
  );

  if (error) {
    return NextResponse.json({ ok: true, mode: "local", warning: error.message });
  }

  return NextResponse.json({ ok: true, mode: "supabase" });
}

export async function DELETE(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: "local" });
  }

  const session = await checkServerSession();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ ok: true, mode: "guest" });
  }

  const scope = req.nextUrl.searchParams.get("scope");
  const pagePath = req.nextUrl.searchParams.get("pagePath");

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: true, mode: "local" });
  }

  let q = admin.from("user_wallpapers").delete().eq("user_id", session.userId);
  if (scope) q = q.eq("scope", scope);
  if (pagePath) q = q.eq("page_path", pagePath);
  await q;

  return NextResponse.json({ ok: true });
}
