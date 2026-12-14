"use server";

import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/auth";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { notifyAdminEvent } from "@/lib/notify";

const emailSchema = z.string().email("Invalid email address");

async function checkAuth() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("admin-session")?.value;
  if (!sessionCookie) throw new Error("Unauthorized. Admin session required.");
  
  const session = await verifySession(sessionCookie);
  if (!session) throw new Error("Unauthorized. Expired session.");
  return session;
}

export async function subscribeToNewsletter(email: string) {
  try {
    const validatedEmail = emailSchema.parse(email.trim().toLowerCase());

    // Check if already subscribed
    const existing = await prisma.subscriber.findUnique({
      where: { email: validatedEmail },
    });

    if (existing) {
      return { success: true, alreadySubscribed: true };
    }

    const subscriber = await prisma.subscriber.create({
      data: { email: validatedEmail },
    });

    revalidatePath("/admin"); // Revalidate admin dashboard if it shows subscribers count
    return { success: true, data: subscriber };
  } catch (error: any) {
    console.error("Subscription error:", error);
    return { success: false, error: error.message || "Failed to subscribe." };
  }
}

export async function getSubscribers() {
  try {
    await checkAuth();
    return await prisma.subscriber.findMany({
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Failed to fetch subscribers:", error);
    return [];
  }
}

export async function deleteSubscriber(id: string) {
  try {
    await checkAuth();
    await prisma.subscriber.delete({
      where: { id },
    });
    await notifyAdminEvent("Abone silindi", `id: ${id}`);
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete subscriber:", error);
    return { success: false, error: error.message || "Failed to delete subscriber." };
  }
}
