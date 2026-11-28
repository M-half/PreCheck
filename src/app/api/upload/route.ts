import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { assertAuthenticated } from "@/server/lib/guard";
import { fail, ok } from "@/server/lib/api";
import { ValidationError, UnauthorizedError } from "@/server/lib/errors";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import crypto from "crypto";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * POST /api/upload
 * Role: Authenticated users (Mitra, AdminQC, AdminKatalog, AdminKeuangan, Pembeli)
 * Request: multipart/form-data (field 'file')
 * Response: { url: string, filename: string, size: number, mimeType: string }
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return fail(new UnauthorizedError("Silakan masuk terlebih dahulu"));
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return fail(new ValidationError("File tidak ditemukan dalam request"));
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return fail(
        new ValidationError(
          `Format file '${file.type}' tidak didukung. Harap unggah JPEG, PNG, atau WebP`
        )
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return fail(new ValidationError("Ukuran file melebihi batas maksimal 5MB"));
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate unique filename
    const ext = file.name.split(".").pop() || "jpg";
    const uniqueId = crypto.randomBytes(12).toString("hex");
    const filename = `${Date.now()}-${uniqueId}.${ext}`;

    const uploadDir = join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(join(uploadDir, filename), buffer);

    const publicUrl = `/uploads/${filename}`;

    return ok({
      url: publicUrl,
      filename,
      size: file.size,
      mimeType: file.type,
    });
  } catch (error) {
    return fail(
      new ValidationError(
        error instanceof Error ? error.message : "Gagal mengunggah file"
      )
    );
  }
}
