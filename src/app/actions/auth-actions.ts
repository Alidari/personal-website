"use server";

import { prisma } from "@/lib/db";
import { verifyPassword, signSession } from "@/lib/auth";
import { cookies, headers } from "next/headers";
import { z } from "zod";
import { notifyAdminEvent } from "@/lib/notify";

// In-memory brute-force protection (single container deployment).
// Every MAX_FAILED_ATTEMPTS failures lock the IP out; each repeated lockout
// lasts 4x longer than the previous one (15m -> 1h -> 4h -> 16h -> 24h cap).
// The escalation is forgotten after FORGET_AFTER_MS with no failure and no active lockout.
const MAX_FAILED_ATTEMPTS = 5;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const BASE_LOCKOUT_MS = 15 * 60 * 1000;
const LOCKOUT_MULTIPLIER = 4;
const MAX_LOCKOUT_MS = 24 * 60 * 60 * 1000;
const FORGET_AFTER_MS = 24 * 60 * 60 * 1000;
const MAX_TRACKED_IPS = 5000;

type AttemptState = {
  failures: number;
  windowStart: number;
  lockouts: number;
  lockedUntil: number;
  lastFailureAt: number;
};

const attempts = new Map<string, AttemptState>();

function lockoutDuration(lockouts: number): number {
  return Math.min(BASE_LOCKOUT_MS * LOCKOUT_MULTIPLIER ** (lockouts - 1), MAX_LOCKOUT_MS);
}

function formatDuration(ms: number): string {
  const minutes = Math.ceil(ms / 60000);
  if (minutes < 60) return `${minutes} dakika`;
  const hours = Math.round((minutes / 60) * 10) / 10;
  return `${hours} saat`;
}

function getState(ip: string, now: number): AttemptState | undefined {
  const state = attempts.get(ip);
  if (state && now - Math.max(state.lastFailureAt, state.lockedUntil) > FORGET_AFTER_MS) {
    attempts.delete(ip);
    return undefined;
  }
  return state;
}

function pruneAttempts(now: number) {
  if (attempts.size < MAX_TRACKED_IPS) return;
  for (const [ip] of attempts) getState(ip, now);
}

/** Remaining lockout in ms, or 0 if the IP may try to log in. */
function lockoutRemaining(ip: string): number {
  const now = Date.now();
  const state = getState(ip, now);
  return state && state.lockedUntil > now ? state.lockedUntil - now : 0;
}

/** Records a failure; returns the new lockout if this failure triggered one. */
function recordFailure(ip: string): { durationMs: number; lockouts: number } | null {
  const now = Date.now();
  pruneAttempts(now);
  let state = getState(ip, now);
  if (!state) {
    state = { failures: 0, windowStart: now, lockouts: 0, lockedUntil: 0, lastFailureAt: now };
    attempts.set(ip, state);
  }
  if (now - state.windowStart > ATTEMPT_WINDOW_MS) {
    state.failures = 0;
    state.windowStart = now;
  }
  state.failures++;
  state.lastFailureAt = now;

  if (state.failures < MAX_FAILED_ATTEMPTS) return null;

  state.lockouts++;
  const durationMs = lockoutDuration(state.lockouts);
  state.lockedUntil = now + durationMs;
  state.failures = 0;
  state.windowStart = now;
  return { durationMs, lockouts: state.lockouts };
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

    const remaining = lockoutRemaining(client.ip);
    if (remaining > 0) {
      const minutes = Math.ceil(remaining / 60000);
      console.warn(`[AUTH] Locked out login attempt ip=${client.ip} country=${client.country} user=${data.username} remaining=${minutes}m ua="${client.userAgent}"`);
      return { success: false, error: `Too many failed attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.` };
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
      const lockout = recordFailure(client.ip);
      if (lockout) {
        await notifyAdminEvent(
          "⚠️ Admin girişi kilitlendi",
          `${MAX_FAILED_ATTEMPTS} başarısız deneme, kullanıcı adı: ${data.username}\n` +
            `${lockout.lockouts}. kilit, süre: ${formatDuration(lockout.durationMs)}`
        );
      }
      console.warn(`[AUTH] Failed login ip=${client.ip} country=${client.country} user=${data.username} ua="${client.userAgent}"`);
      return { success: false, error: "Invalid username or password." };
    }

    attempts.delete(client.ip);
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
