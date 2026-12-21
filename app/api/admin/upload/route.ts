import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { adminGuard, badRequest } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MEDIA_BUCKET = "prahamya-media";
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_FILES = 12;

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

function safeFolder(input: FormDataEntryValue | null): string {
  const clean = String(input ?? "general")
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "")
    .slice(0, 32);
  return clean || "general";
}

function safeBaseName(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || "image";
}

export async function POST(request: Request) {
  const denied = await adminGuard();
  if (denied) return denied;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return badRequest("Invalid upload request. Please choose image files and try again.");
  }

  const entries = form.getAll("files");
  const files = entries.filter((entry): entry is File => typeof entry === "object" && entry !== null && "arrayBuffer" in entry);
  const folder = safeFolder(form.get("folder"));

  if (files.length === 0) return badRequest("Please choose at least one image to upload.");
  if (files.length > MAX_FILES) return badRequest(`You can upload up to ${MAX_FILES} images at a time.`);

  const admin = createAdminClient();

  // Make sure the public media bucket exists (first run / fresh project).
  try {
    const { data: bucket } = await admin.storage.getBucket(MEDIA_BUCKET);
    if (!bucket) {
      await admin.storage.createBucket(MEDIA_BUCKET, {
        public: true,
        fileSizeLimit: "10MB",
        allowedMimeTypes: Object.keys(ALLOWED),
      });
    }
  } catch {
    // If the lookup fails, the upload below will surface a clear error.
  }

  const uploaded: Array<{ url: string; path: string; name: string; size: number; type: string }> = [];
  const errors: string[] = [];

  for (const file of files) {
    const ext = ALLOWED[file.type];
    if (!ext) {
      errors.push(`${file.name}: unsupported format. Use JPG, PNG, WEBP, AVIF or GIF.`);
      continue;
    }
    if (file.size <= 0) {
      errors.push(`${file.name}: the file is empty.`);
      continue;
    }
    if (file.size > MAX_FILE_SIZE) {
      errors.push(`${file.name}: larger than 10 MB.`);
      continue;
    }

    const path = `${folder}/${new Date().getFullYear()}/${Date.now()}-${randomUUID().slice(0, 8)}-${safeBaseName(file.name)}.${ext}`;
    try {
      const buffer = Buffer.from(await file.arrayBuffer());
      const { error } = await admin.storage.from(MEDIA_BUCKET).upload(path, buffer, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });
      if (error) {
        errors.push(`${file.name}: ${error.message}`);
        continue;
      }
      const { data } = admin.storage.from(MEDIA_BUCKET).getPublicUrl(path);
      uploaded.push({ url: data.publicUrl, path, name: file.name, size: file.size, type: file.type });
    } catch (err) {
      errors.push(`${file.name}: ${(err as Error).message}`);
    }
  }

  if (uploaded.length === 0) {
    return NextResponse.json({ error: errors[0] ?? "Upload failed. Please try again.", errors }, { status: 400 });
  }

  return NextResponse.json({ files: uploaded, errors });
}
