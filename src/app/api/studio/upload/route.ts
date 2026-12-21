import { NextRequest, NextResponse } from "next/server";
import { checkServerSession } from "@/lib/auth/serverAuth";
import { isSupabaseAdminConfigured } from "@/lib/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(req: NextRequest) {
  const session = await checkServerSession();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json(
      { error: "Please sign in to upload studio images." },
      { status: 401 }
    );
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image file provided." }, { status: 400 });
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Only JPG, JPEG, PNG, and WebP images are supported." },
      { status: 400 }
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image must be 5MB or smaller." },
      { status: 400 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    // Convert to data URL for local preview if Storage admin key isn't active
    const buf = Buffer.from(await file.arrayBuffer());
    const dataUrl = `data:${file.type};base64,${buf.toString("base64")}`;
    return NextResponse.json({ ok: true, imageUrl: dataUrl, mode: "local" });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Storage unavailable." }, { status: 503 });
  }

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `studio/${session.userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  // Ensure private studio bucket exists (ignore if already created)
  await admin.storage.createBucket("studio-creations", { public: false }).catch(() => {});

  const { error: uploadErr } = await admin.storage
    .from("studio-creations")
    .upload(path, buffer, { contentType: file.type, upsert: false });

  if (uploadErr) {
    return NextResponse.json({ error: uploadErr.message }, { status: 400 });
  }

  // Private signed URL (valid 7 days; refreshed on GET /api/studio/creations)
  const { data: signed } = await admin.storage
    .from("studio-creations")
    .createSignedUrl(path, 60 * 60 * 24 * 7);

  return NextResponse.json({
    ok: true,
    storagePath: path,
    imageUrl: signed?.signedUrl || "",
    mode: "supabase",
  });
}
