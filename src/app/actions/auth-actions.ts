"use server";

import { prisma } from "@/lib/db";
import { verifyPassword, signSession } from "@/lib/auth";
import { cookies } from "next/headers";
import { z } from "zod";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export async function loginAction(rawData: z.infer<typeof loginSchema>) {
  try {
    const data = loginSchema.parse(rawData);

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
      return { success: false, error: "Invalid username or password." };
    }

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
