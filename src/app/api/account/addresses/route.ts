import { NextRequest, NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { savedAddressSchema } from "@/lib/validation";
import { isSupabaseConfigured } from "@/lib/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ addresses: [], mode: "demo" });
  }

  const session = await checkServerSession();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!session.emailVerified) {
    return NextResponse.json({ error: "Verify your email first." }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ addresses: [] });

  const { data, error } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", session.userId)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    const isMissing =
      error.code === "PGRST205" ||
      error.message.toLowerCase().includes("schema cache");
    if (isMissing) {
      return NextResponse.json(
        {
          error:
            "Database table 'public.addresses' has not been created yet. Run supabase/schema.sql in Supabase Dashboard → SQL Editor.",
          schemaMissing: true,
          addresses: [],
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    addresses: (data ?? []).map((row) => ({
      id: row.id,
      userId: row.user_id,
      label: row.label,
      fullName: row.full_name,
      phone: row.phone,
      line1: row.line1,
      line2: row.line2 ?? "",
      city: row.city,
      state: row.state,
      postalCode: row.postal_code,
      isDefault: Boolean(row.is_default),
      createdAt: row.created_at,
    })),
  });
}

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured yet." },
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
  const parsed = savedAddressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid address." },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  if (parsed.data.isDefault) {
    await supabase
      .from("addresses")
      .update({ is_default: false })
      .eq("user_id", session.userId);
  }

  const { data, error } = await supabase
    .from("addresses")
    .insert({
      user_id: session.userId,
      label: parsed.data.label,
      full_name: parsed.data.fullName,
      phone: parsed.data.phone,
      line1: parsed.data.line1,
      line2: parsed.data.line2 || null,
      city: parsed.data.city,
      state: parsed.data.state,
      postal_code: parsed.data.postalCode,
      is_default: Boolean(parsed.data.isDefault),
    })
    .select()
    .single();

  if (error) {
    const isMissing =
      error.code === "PGRST205" ||
      error.message.toLowerCase().includes("schema cache");
    if (isMissing) {
      return NextResponse.json(
        {
          error:
            "Database table 'public.addresses' has not been created yet. Run supabase/schema.sql in Supabase Dashboard → SQL Editor.",
          schemaMissing: true,
          addresses: [],
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(
    {
      address: {
        id: data.id,
        label: data.label,
        fullName: data.full_name,
        phone: data.phone,
        line1: data.line1,
        line2: data.line2 ?? "",
        city: data.city,
        state: data.state,
        postalCode: data.postal_code,
        isDefault: Boolean(data.is_default),
      },
    },
    { status: 201 }
  );
}

export async function DELETE(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const session = await checkServerSession();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Address ID is required." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const { error } = await supabase
    .from("addresses")
    .delete()
    .eq("id", id)
    .eq("user_id", session.userId);

  if (error) {
    const isMissing =
      error.code === "PGRST205" ||
      error.message.toLowerCase().includes("schema cache");
    if (isMissing) {
      return NextResponse.json(
        {
          error:
            "Database table 'public.addresses' has not been created yet. Run supabase/schema.sql in Supabase Dashboard → SQL Editor.",
          schemaMissing: true,
          addresses: [],
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
