import { NextRequest, NextResponse } from "next/server";
import path from "node:path";
import fs from "node:fs/promises";
import { getAdminSession } from "@/lib/auth";
import { getSupabaseServerClient } from "@/lib/supabase";

const STORAGE_BUCKET = "menu-images";

export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to upload images." },
        { status: 401 }
      );
    }

    const data = await request.formData();
    const file = data.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No image file provided" },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are allowed (JPG, PNG, WebP, GIF)" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const uniqueFilename = `${Date.now()}-${cleanName}`;

    let storageErrorMessage: string | null = null;
    try {
      const supabase = getSupabaseServerClient();
      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(uniqueFilename, buffer, {
          contentType: file.type,
          upsert: false,
        });

      if (!uploadError) {
        const { data: publicData } = supabase.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(uniqueFilename);

        return NextResponse.json({
          success: true,
          url: publicData.publicUrl,
          filename: uniqueFilename,
          storage: "supabase",
        });
      }
      storageErrorMessage = uploadError.message;
    } catch (err) {
      storageErrorMessage =
        err instanceof Error ? err.message : "Supabase Storage upload failed";
    }

    // Vercel serverless filesystem is read-only; require Supabase Storage in production
    if (process.env.VERCEL) {
      return NextResponse.json(
        {
          error: `Supabase Storage upload failed (${storageErrorMessage ?? "unknown error"}). Ensure the '${STORAGE_BUCKET}' bucket exists and SUPABASE_SECRET_KEY is configured in Vercel.`,
        },
        { status: 500 }
      );
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });
    const filePath = path.join(uploadsDir, uniqueFilename);

    await fs.writeFile(filePath, buffer);

    const publicUrl = `/uploads/${uniqueFilename}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      filename: uniqueFilename,
      storage: "local",
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload image" },
      { status: 500 }
    );
  }
}
