"use server";

import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/auth";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { notifyAdminEvent } from "@/lib/notify";

const skillSchema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.string().min(1, "Category is required"),
  level: z.string().nullable().optional(),
  icon: z.string().min(1, "Icon is required"),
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

export async function getSkills() {
  try {
    return await prisma.skill.findMany({
      orderBy: { order: "asc" },
    });
  } catch (error) {
    console.error("Failed to fetch skills:", error);
    return [];
  }
}

export async function createSkill(rawData: z.infer<typeof skillSchema>) {
  try {
    await checkAuth();
    const data = skillSchema.parse(rawData);

    const newSkill = await prisma.skill.create({
      data: {
        name: data.name,
        category: data.category,
        level: data.level,
        icon: data.icon,
        order: data.order,
      },
    });

    revalidatePath("/");
    await notifyAdminEvent("Yetenek oluşturuldu", newSkill.name);
    return { success: true, data: newSkill };
  } catch (error: any) {
    console.error("Failed to create skill:", error);
    return { success: false, error: error.message || "Failed to create skill." };
  }
}

export async function updateSkill(id: string, rawData: z.infer<typeof skillSchema>) {
  try {
    await checkAuth();
    const data = skillSchema.parse(rawData);

    const updatedSkill = await prisma.skill.update({
      where: { id },
      data: {
        name: data.name,
        category: data.category,
        level: data.level,
        icon: data.icon,
        order: data.order,
      },
    });

    revalidatePath("/");
    await notifyAdminEvent("Yetenek güncellendi", updatedSkill.name);
    return { success: true, data: updatedSkill };
  } catch (error: any) {
    console.error("Failed to update skill:", error);
    return { success: false, error: error.message || "Failed to update skill." };
  }
}

export async function deleteSkill(id: string) {
  try {
    await checkAuth();
    await prisma.skill.delete({
      where: { id },
    });

    revalidatePath("/");
    await notifyAdminEvent("Yetenek silindi", `id: ${id}`);
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete skill:", error);
    return { success: false, error: error.message || "Failed to delete skill." };
  }
}
