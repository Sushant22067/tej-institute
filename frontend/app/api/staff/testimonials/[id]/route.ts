import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { deleteDriveFile, getOrCreateDriveFolder, TEJ_DRIVE_ROOT_FOLDER_ID, uploadDriveFile } from "@/lib/google-drive";

export const runtime = "nodejs";
const MAX_FILE_SIZE = 100 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "video/mp4", "video/webm", "video/quicktime"]);
const MEDIA_TYPES = ["TEXT", "IMAGE", "VIDEO"] as const;
type Context = { params: Promise<{ id: string }> };
function canManage(role?: string) { return role === "FACULTY" || role === "ADMIN"; }
function fail(message: string, status = 400) { return NextResponse.json({ success: false, message }, { status }); }

export async function PATCH(request: Request, { params }: Context) {
  let uploadedId: string | null = null;
  try {
    const user = await getCurrentUser();
    if (!user || !canManage(user.role)) return fail("Staff access required.", 403);
    const { id } = await params;
    const existing = await prisma.testimonial.findUnique({ where: { id } });
    if (!existing) return fail("Testimonial not found.", 404);

    const form = await request.formData();
    const name = String(form.get("name") ?? "").trim();
    const category = String(form.get("category") ?? "").trim();
    const text = String(form.get("text") ?? "").trim();
    const mediaType = String(form.get("mediaType") ?? existing.mediaType).toUpperCase();
    const published = String(form.get("published") ?? String(existing.published)) === "true";
    const displayOrder = Number(form.get("displayOrder") ?? existing.displayOrder);
    const removeMedia = String(form.get("removeMedia") ?? "false") === "true";
    const file = form.get("file");

    if (!name || !category || !text) return fail("Name, category and testimonial text are required.");
    if (!MEDIA_TYPES.includes(mediaType as (typeof MEDIA_TYPES)[number])) return fail("Invalid media type.");
    if (!Number.isInteger(displayOrder) || displayOrder < 0) return fail("Display order must be a non-negative integer.");
    if (file instanceof File && file.size > 0 && mediaType === "TEXT") return fail("Choose IMAGE or VIDEO when uploading a file.");

    let driveFileId = existing.driveFileId;
    let driveFolderId = existing.driveFolderId;
    let fileName = existing.fileName;
    let fileSize = existing.fileSize;
    let mimeType = existing.mimeType;
    const oldDriveId = existing.driveFileId;

    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_FILE_SIZE) return fail("File must be smaller than 100 MB.");
      if (!ALLOWED_MIME_TYPES.has(file.type)) return fail("Unsupported media format.");
      if (mediaType === "IMAGE" && !file.type.startsWith("image/")) return fail("Choose an image file.");
      if (mediaType === "VIDEO" && !file.type.startsWith("video/")) return fail("Choose a video file.");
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
    } else if (removeMedia || mediaType === "TEXT") {
      driveFileId = null;
      driveFolderId = null;
      fileName = null;
      fileSize = null;
      mimeType = null;
    } else if (mediaType !== existing.mediaType && !existing.driveFileId) {
      return fail("Upload a file for the selected media type.");
    }

    const updated = await prisma.testimonial.update({
      where: { id },
      data: { name, category, text, mediaType, published, displayOrder, driveFileId, driveFolderId, fileName, fileSize, mimeType },
    });
    uploadedId = null;

    if (oldDriveId && oldDriveId !== driveFileId) {
      try { await deleteDriveFile(oldDriveId); }
      catch (cleanupError) { console.error("Old testimonial media cleanup failed:", cleanupError); }
    }
    return NextResponse.json({ success: true, testimonial: { ...updated, mediaUrl: updated.driveFileId ? `/api/testimonials/${updated.id}/media` : null } });
  } catch (error) {
    if (uploadedId) {
      try { await deleteDriveFile(uploadedId); } catch (cleanupError) { console.error("Replacement upload cleanup failed:", cleanupError); }
    }
    console.error("Staff testimonials PATCH error:", error);
    return fail(error instanceof Error ? error.message : "Unable to update testimonial.", 500);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const user = await getCurrentUser();
    if (!user || !canManage(user.role)) return fail("Staff access required.", 403);
    const { id } = await params;
    const existing = await prisma.testimonial.findUnique({ where: { id } });
    if (!existing) return fail("Testimonial not found.", 404);
    await prisma.testimonial.delete({ where: { id } });
    if (existing.driveFileId) {
      try { await deleteDriveFile(existing.driveFileId); }
      catch (cleanupError) { console.error("Deleted testimonial but Drive cleanup failed:", cleanupError); }
    }
    return NextResponse.json({ success: true, message: "Testimonial deleted." });
  } catch (error) {
    console.error("Staff testimonials DELETE error:", error);
    return fail("Unable to delete testimonial.", 500);
  }
}
