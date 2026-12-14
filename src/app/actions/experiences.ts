"use server";

import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/auth";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { notifyAdminEvent } from "@/lib/notify";

const experienceSchema = z.object({
  role: z.string().min(1, "Role is required"),
  company: z.string().min(1, "Company is required"),
  location: z.string().min(1, "Location is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().default("Present"),
  description: z.string().min(1, "Description is required"),
  logoUrl: z.string().nullable().optional(),
  order: z.number().default(0),
});

async function checkAuth() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("admin-session")?.value;
  if (!sessionCookie) throw new Error("Unauthorized. Admin session required.");
  
  const session = await verifySession(sessionCookie);
  if (!session) throw new Error("Unauthorized. Expired session.");
  return session;
}

export async function getExperiences() {
  try {
    return await prisma.experience.findMany({
      orderBy: { order: "asc" },
    });
  } catch (error) {
    console.error("Failed to fetch experiences:", error);
    return [];
  }
}

export async function createExperience(rawData: z.infer<typeof experienceSchema>) {
  try {
    await checkAuth();
    const data = experienceSchema.parse(rawData);

    const newExp = await prisma.experience.create({
      data: {
        role: data.role,
        company: data.company,
        location: data.location,
        startDate: data.startDate,
        endDate: data.endDate,
        description: data.description,
        logoUrl: data.logoUrl,
        order: data.order,
      },
    });

    revalidatePath("/");
    await notifyAdminEvent("Deneyim oluşturuldu", `${newExp.role} @ ${newExp.company}`);
    return { success: true, data: newExp };
  } catch (error: any) {
    console.error("Failed to create experience:", error);
    return { success: false, error: error.message || "Failed to create experience." };
  }
}

export async function updateExperience(id: string, rawData: z.infer<typeof experienceSchema>) {
  try {
    await checkAuth();
    const data = experienceSchema.parse(rawData);

    const updatedExp = await prisma.experience.update({
      where: { id },
      data: {
        role: data.role,
        company: data.company,
        location: data.location,
        startDate: data.startDate,
        endDate: data.endDate,
        description: data.description,
        logoUrl: data.logoUrl,
        order: data.order,
      },
    });

    revalidatePath("/");
    await notifyAdminEvent("Deneyim güncellendi", `${updatedExp.role} @ ${updatedExp.company}`);
    return { success: true, data: updatedExp };
  } catch (error: any) {
    console.error("Failed to update experience:", error);
    return { success: false, error: error.message || "Failed to update experience." };
  }
}

export async function deleteExperience(id: string) {
  try {
    await checkAuth();
    await prisma.experience.delete({
      where: { id },
    });

    revalidatePath("/");
    await notifyAdminEvent("Deneyim silindi", `id: ${id}`);
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete experience:", error);
    return { success: false, error: error.message || "Failed to delete experience." };
  }
}
