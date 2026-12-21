import { NextRequest, NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { profileUpdateSchema } from "@/lib/validation";
import { isSupabaseConfigured } from "@/lib/config";
import { awardRulePoints } from "@/lib/rewards/engine";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function PATCH(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase Authentication is not configured yet." },
      { status: 503 }
    );
  }

  const session = await checkServerSession();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!session.emailVerified) {
    return NextResponse.json({ error: "Verify your email first." }, { status: 403 });
  }

  const body = await req.json();
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid profile details." },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  // Strictly update only full_name and phone — NEVER role or email!
  const { data, error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", session.userId)
    .select("id, email, full_name, phone, role")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (data.full_name && data.phone) {
    await awardRulePoints({
      userId: session.userId,
      ruleId: "profile_complete",
      description: "Profile Completed Bonus",
      idempotencyKey: `rule:profile_complete:${session.userId}`,
    }).catch(() => {});
  }

  return NextResponse.json({
    ok: true,
    profile: {
      id: data.id,
      email: data.email,
      fullName: data.full_name ?? "",
      phone: data.phone ?? "",
      role: data.role,
    },
  });
}
