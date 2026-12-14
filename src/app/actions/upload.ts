"use server";

import { verifySession } from "@/lib/auth";
import { cookies } from "next/headers";
import * as fs from "fs";
import * as path from "path";
import { webcrypto } from "crypto";
import { notifyAdminEvent } from "@/lib/notify";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB limit
const ALLOWED_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp", ".gif"];

async function checkAuth() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("admin-session")?.value;
  if (!sessionCookie) throw new Error("Unauthorized. Admin session required.");
  
  const session = await verifySession(sessionCookie);
  if (!session) throw new Error("Unauthorized. Expired session.");
  return session;
}

export async function uploadImage(formData: FormData): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    await checkAuth();

    const file = formData.get("file") as File;
    if (!file) {
      return { success: false, error: "No file was uploaded." };
    }

    // 1. Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return { success: false, error: "File exceeds 5MB size limit." };
    }

    // 2. Validate extension
    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return { success: false, error: "File type not supported. Allowed: PNG, JPG, JPEG, WEBP, GIF." };
    }

    // 3. Convert file to buffer and perform Magic Bytes verification
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    // Check first 8 bytes for signature
    const hexHeader = buffer.subarray(0, 8).toString("hex").toUpperCase();
    const asciiHeader = buffer.subarray(0, 4).toString("ascii");
    const webpHeader = buffer.subarray(8, 12).toString("ascii");

    let isValidImage = false;
    
    // PNG: 89 50 4E 47
    if (hexHeader.startsWith("89504E47")) isValidImage = true;
    // JPEG: FF D8 FF
    else if (hexHeader.startsWith("FFD8FF")) isValidImage = true;
    // GIF: 47 49 46 38
    else if (hexHeader.startsWith("47494638")) isValidImage = true;
    // WEBP: RIFF...WEBP
    else if (asciiHeader === "RIFF" && webpHeader === "WEBP") isValidImage = true;

    if (!isValidImage) {
      return { success: false, error: "Security check failed: File content does not match the image header signature." };
    }

    // 4. Generate a unique, unpredictable random name to avoid conflicts and path traversal
    const uuid = crypto.randomUUID();
    const safeFilename = `${uuid}${ext}`;

    // 5. Secure target storage in a dedicated uploads directory (outside public to support persistence & dynamic serving)
    const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const targetFilePath = path.join(uploadDir, safeFilename);

    // Write file to target storage directory
    fs.writeFileSync(targetFilePath, buffer);

    const relativeUrl = `/uploads/${safeFilename}`;
    console.log(`✅ Secure local image uploaded to: ${relativeUrl}`);

    await notifyAdminEvent("Görsel yüklendi", `${relativeUrl} (${file.name}, ${Math.round(file.size / 1024)} KB)`);
    return { success: true, url: relativeUrl };
  } catch (error: any) {
    console.error("Local file upload handler error:", error);
    return { success: false, error: error.message || "Failed to upload image securely." };
  }
}
