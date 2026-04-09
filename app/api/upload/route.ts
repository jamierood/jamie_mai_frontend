import { NextRequest, NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase/server";

/**
 * POST /api/upload — Two modes:
 *
 * 1. `mode=signed-url` (JSON body): Returns a signed upload URL for direct client→Supabase upload.
 *    Body: { bucket, storagePath, fileName, contentType }
 *    Returns: { signedUrl, token, filePath }
 *
 * 2. Default (FormData body): Proxies file through server. Works locally but hits Vercel's 4.5MB limit.
 *    Body: FormData with file, bucket, storagePath
 *    Returns: { filePath, fileName }
 */
export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") ?? "";

    // Mode 1: Signed URL (JSON body)
    if (contentType.includes("application/json")) {
      const body = await request.json();
      const { bucket, storagePath, fileName, contentType: fileContentType } = body;

      if (!bucket || !storagePath || !fileName) {
        return NextResponse.json(
          { error: "Missing bucket, storagePath, or fileName" },
          { status: 400 }
        );
      }

      const timestamp = Date.now();
      const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
      const fullPath = `${storagePath}/${timestamp}-${safeName}`;

      const supabase = getServiceClient();
      const { data, error: signError } = await supabase.storage
        .from(bucket)
        .createSignedUploadUrl(fullPath);

      if (signError || !data) {
        console.error("Signed URL error:", signError);
        return NextResponse.json(
          { error: signError?.message ?? "Failed to create signed URL" },
          { status: 500 }
        );
      }

      return NextResponse.json({
        signedUrl: data.signedUrl,
        token: data.token,
        filePath: fullPath,
      });
    }

    // Mode 2: Direct upload (FormData body) — for local dev or small files
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const bucket = formData.get("bucket") as string | null;
    const storagePath = formData.get("storagePath") as string | null;

    if (!file || !bucket || !storagePath) {
      return NextResponse.json(
        { error: "Missing file, bucket, or storagePath" },
        { status: 400 }
      );
    }

    const timestamp = Date.now();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const fullPath = `${storagePath}/${timestamp}-${safeName}`;

    const buffer = Buffer.from(await file.arrayBuffer());

    const supabase = getServiceClient();
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(fullPath, buffer, {
        contentType: file.type || "application/pdf",
        upsert: true,
      });

    if (uploadError) {
      console.error("Storage upload error:", uploadError);
      return NextResponse.json(
        { error: uploadError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      filePath: fullPath,
      fileName: file.name,
    });
  } catch (err) {
    console.error("Upload route error:", err);
    return NextResponse.json(
      { error: "Upload failed" },
      { status: 500 }
    );
  }
}
