"use server";

import { prisma } from "@/lib/db";
import { verifyPassword, signSession } from "@/lib/auth";
import { cookies, headers } from "next/headers";
import { z } from "zod";
import { notifyAdminEvent } from "@/lib/notify";

// Simple in-memory brute-force protection (single container deployment)
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;
const failedAttempts = new Map<string, { count: number; firstAt: number }>();

function isLockedOut(ip: string): boolean {
  const entry = failedAttempts.get(ip);
  if (!entry) return false;
  if (Date.now() - entry.firstAt > LOCKOUT_WINDOW_MS) {
    failedAttempts.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailure(ip: string) {
  const entry = failedAttempts.get(ip);
  if (!entry || Date.now() - entry.firstAt > LOCKOUT_WINDOW_MS) {
    failedAttempts.set(ip, { count: 1, firstAt: Date.now() });
  } else {
    entry.count++;
  }
}

async function getClientInfo() {
  const h = await headers();
  const ip =
    h.get("cf-connecting-ip") ||
    h.get("x-forwarded-for")?.split(",")[0].trim() ||
    h.get("x-real-ip") ||
    "unknown";
  return {
    ip,
    country: h.get("cf-ipcountry") || "-",
    userAgent: h.get("user-agent") || "-",
  };
}

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export async function loginAction(rawData: z.infer<typeof loginSchema>) {
  try {
    const data = loginSchema.parse(rawData);
    const client = await getClientInfo();

    if (isLockedOut(client.ip)) {
      console.warn(`[AUTH] Locked out login attempt ip=${client.ip} country=${client.country} user=${data.username} ua="${client.userAgent}"`);
      return { success: false, error: "Too many failed attempts. Try again in 15 minutes." };
    }

    // Constant-time execution window (protection against timing attacks)
    const startTime = Date.now();

    const user = await prisma.adminUser.findUnique({
      where: { username: data.username },
    });

    let isValid = false;
    if (user) {
      isValid = await verifyPassword(data.password, user.passwordHash);
    } else {
      // Run a dummy verification to waste matching CPU time
      await verifyPassword("dummy_password", "dummy_salt:dummy_hash");
    }

    // Force minimum response delay of 500ms to throttle brute force attempts
    const elapsed = Date.now() - startTime;
    if (elapsed < 500) {
      await new Promise(resolve => setTimeout(resolve, 500 - elapsed));
    }

    if (!isValid || !user) {
      recordFailure(client.ip);
      if (isLockedOut(client.ip)) {
        await notifyAdminEvent("⚠️ Admin girişi kilitlendi", `${MAX_FAILED_ATTEMPTS} başarısız deneme, kullanıcı adı: ${data.username}`);
      }
      console.warn(`[AUTH] Failed login ip=${client.ip} country=${client.country} user=${data.username} ua="${client.userAgent}"`);
      return { success: false, error: "Invalid username or password." };
    }

    failedAttempts.delete(client.ip);
    await notifyAdminEvent("Admin paneline giriş yapıldı", `Kullanıcı: ${user.username}`);
    console.log(`[AUTH] Successful login ip=${client.ip} country=${client.country} user=${user.username} ua="${client.userAgent}"`);

    // Generate secure session JWT token
    const token = await signSession({
      userId: user.id,
      username: user.username,
    });

    // Save session in HttpOnly, Secure, Lax cookie
    const cookieStore = await cookies();
    cookieStore.set("admin-session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 2 * 60 * 60, // 2 hours
    });

    return { success: true };
  } catch (error: any) {
    console.error("Login action error:", error);
    return { success: false, error: "An unexpected error occurred during login." };
  }
}

export async function logoutAction() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete("admin-session");
    return { success: true };
  } catch (error) {
    console.error("Logout action error:", error);
    return { success: false, error: "Failed to logout." };
  }
}
