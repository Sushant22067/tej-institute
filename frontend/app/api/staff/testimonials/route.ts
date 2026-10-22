import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { deleteDriveFile, getOrCreateDriveFolder, TEJ_DRIVE_ROOT_FOLDER_ID, uploadDriveFile } from "@/lib/google-drive";

export const runtime = "nodejs";
const MAX_FILE_SIZE = 100 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "video/mp4", "video/webm", "video/quicktime"]);
const MEDIA_TYPES = ["TEXT", "IMAGE", "VIDEO"] as const;
function canManage(role?: string) { return role === "FACULTY" || role === "ADMIN"; }
function fail(message: string, status = 400) { return NextResponse.json({ success: false, message }, { status }); }

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || !canManage(user.role)) return fail("Staff access required.", 403);
    const testimonials = await prisma.testimonial.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }] });
    return NextResponse.json({ success: true, testimonials: testimonials.map((t) => ({ ...t, mediaUrl: t.driveFileId ? `/api/testimonials/${t.id}/media` : null })) });
  } catch (error) {
    console.error("Staff testimonials GET error:", error);
    return fail("Unable to load testimonials.", 500);
  }
}

export async function POST(request: Request) {
  let uploadedId: string | null = null;
  try {
    const user = await getCurrentUser();
    if (!user || !canManage(user.role)) return fail("Staff access required.", 403);
    const form = await request.formData();
    const name = String(form.get("name") ?? "").trim();
    const category = String(form.get("category") ?? "").trim();
    const text = String(form.get("text") ?? "").trim();
    const mediaType = String(form.get("mediaType") ?? "TEXT").toUpperCase();
    const published = String(form.get("published") ?? "false") === "true";
    const displayOrder = Number(form.get("displayOrder") ?? 0);
    const file = form.get("file");

    if (!name || !category || !text) return fail("Name, category and testimonial text are required.");
    if (!MEDIA_TYPES.includes(mediaType as (typeof MEDIA_TYPES)[number])) return fail("Invalid media type.");
    if (!Number.isInteger(displayOrder) || displayOrder < 0) return fail("Display order must be a non-negative integer.");
    if (mediaType === "TEXT" && file instanceof File && file.size > 0) return fail("Text-only testimonials must not include a file.");
    if ((mediaType === "IMAGE" || mediaType === "VIDEO") && !(file instanceof File)) return fail("Select a photo or video file.");

    let driveFileId: string | null = null;
    let driveFolderId: string | null = null;
    let fileName: string | null = null;
    let fileSize: number | null = null;
    let mimeType: string | null = null;

    if (mediaType !== "TEXT" && file instanceof File) {
      if (file.size <= 0 || file.size > MAX_FILE_SIZE) return fail("File must be smaller than 100 MB.");
      if (!ALLOWED_MIME_TYPES.has(file.type)) return fail("Supported formats: JPG, PNG, WebP, AVIF, MP4, WebM and MOV.");
      if (mediaType === "IMAGE" && !file.type.startsWith("image/")) return fail("Choose an image for image testimonials.");
      if (mediaType === "VIDEO" && !file.type.startsWith("video/")) return fail("Choose a video for video testimonials.");

      const folder = await getOrCreateDriveFolder("Testimonials", TEJ_DRIVE_ROOT_FOLDER_ID);
      driveFolderId = folder.id ?? null;
      if (!driveFolderId) throw new Error("Unable to resolve the Testimonials Drive folder.");
      const uploaded = await uploadDriveFile(file, driveFolderId);
      uploadedId = uploaded.id ?? null;
      if (!uploadedId) throw new Error("Google Drive did not return a file ID.");
      driveFileId = uploadedId;
      fileName = file.name;
      fileSize = file.size;
      mimeType = file.type;
    }

    const testimonial = await prisma.testimonial.create({
      data: { name, category, text, mediaType, published, displayOrder, driveFileId, driveFolderId, fileName, fileSize, mimeType },
    });
    uploadedId = null;
    return NextResponse.json({ success: true, testimonial: { ...testimonial, mediaUrl: testimonial.driveFileId ? `/api/testimonials/${testimonial.id}/media` : null } }, { status: 201 });
  } catch (error) {
    if (uploadedId) {
      try { await deleteDriveFile(uploadedId); } catch (cleanupError) { console.error("Testimonial upload cleanup failed:", cleanupError); }
    }
    console.error("Staff testimonials POST error:", error);
    return fail(error instanceof Error ? error.message : "Unable to create testimonial.", 500);
  }
}
