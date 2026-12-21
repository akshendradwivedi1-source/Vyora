import { NextRequest, NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { isSupabaseAdminConfigured } from "@/lib/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 4 * 1024 * 1024; // 4MB

export async function POST(req: NextRequest) {
  const session = await checkServerSession();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No profile image provided." }, { status: 400 });
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Only JPG, PNG, and WebP profile images are allowed." },
      { status: 400 }
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Profile image must be 4MB or smaller." },
      { status: 400 }
    );
  }

  const admin = isSupabaseAdminConfigured() ? createSupabaseAdminClient() : null;
  if (!admin) {
    const buf = Buffer.from(await file.arrayBuffer());
    const dataUrl = `data:${file.type};base64,${buf.toString("base64")}`;
    return NextResponse.json({ ok: true, avatarUrl: dataUrl, mode: "local" });
  }

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `${session.userId}/avatar-${Date.now()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  // Ensure dedicated profile-images bucket exists
  await admin.storage.createBucket("profile-images", { public: true }).catch(() => {});

  const { error: uploadErr } = await admin.storage
    .from("profile-images")
    .upload(path, buffer, { contentType: file.type, upsert: true });

  if (uploadErr) {
    return NextResponse.json({ error: uploadErr.message }, { status: 400 });
  }

  const { data: pub } = admin.storage.from("profile-images").getPublicUrl(path);
  const avatarUrl = `${pub.publicUrl}?v=${Date.now()}`;

  // Save in profiles.avatar_url (if column exists) AND auth user_metadata for instant sync
  await admin
    .from("profiles")
    .update({ avatar_url: avatarUrl, updated_at: new Date().toISOString() })
    .eq("id", session.userId);

  const { data: existingUser } = await admin.auth.admin.getUserById(session.userId);
  await admin.auth.admin.updateUserById(session.userId, {
    user_metadata: {
      ...(existingUser?.user?.user_metadata || {}),
      avatar_url: avatarUrl,
    },
  });

  return NextResponse.json({ ok: true, avatarUrl, storagePath: path, mode: "supabase" });
}

export async function DELETE() {
  const session = await checkServerSession();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const admin = isSupabaseAdminConfigured() ? createSupabaseAdminClient() : null;
  if (admin) {
    await admin
      .from("profiles")
      .update({ avatar_url: null, updated_at: new Date().toISOString() })
      .eq("id", session.userId);

    const { data: existingUser } = await admin.auth.admin.getUserById(session.userId);
    const meta = { ...(existingUser?.user?.user_metadata || {}) };
    delete meta.avatar_url;
    await admin.auth.admin.updateUserById(session.userId, { user_metadata: meta });
  }

  return NextResponse.json({ ok: true, avatarUrl: "" });
}
