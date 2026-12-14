"use server";

import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/auth";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { notifyAdminEvent } from "@/lib/notify";

const projectSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  longDescription: z.string().nullable().optional(),
  tags: z.array(z.string()).min(1, "At least one tag is required"),
  githubUrl: z.string().nullable().optional(),
  liveUrl: z.string().nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  featured: z.boolean().default(false),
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

export async function getProjects() {
  try {
    return await prisma.project.findMany({
      orderBy: { order: "asc" },
    });
  } catch (error) {
    console.error("Failed to fetch projects:", error);
    return [];
  }
}

export async function getFeaturedProjects() {
  try {
    return await prisma.project.findMany({
      where: { featured: true },
      orderBy: { order: "asc" },
    });
  } catch (error) {
    console.error("Failed to fetch featured projects:", error);
    return [];
  }
}

export async function createProject(rawData: z.infer<typeof projectSchema>) {
  try {
    await checkAuth();
    const data = projectSchema.parse(rawData);

    const newProject = await prisma.project.create({
      data: {
        title: data.title,
        description: data.description,
        longDescription: data.longDescription,
        tags: data.tags,
        githubUrl: data.githubUrl,
        liveUrl: data.liveUrl,
        imageUrl: data.imageUrl,
        featured: data.featured,
        order: data.order,
      },
    });

    revalidatePath("/");
    await notifyAdminEvent("Proje oluşturuldu", newProject.title);
    return { success: true, data: newProject };
  } catch (error: any) {
    console.error("Failed to create project:", error);
    return { success: false, error: error.message || "Failed to create project." };
  }
}

export async function updateProject(id: string, rawData: z.infer<typeof projectSchema>) {
  try {
    await checkAuth();
    const data = projectSchema.parse(rawData);

    const updatedProject = await prisma.project.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        longDescription: data.longDescription,
        tags: data.tags,
        githubUrl: data.githubUrl,
        liveUrl: data.liveUrl,
        imageUrl: data.imageUrl,
        featured: data.featured,
        order: data.order,
      },
    });

    revalidatePath("/");
    await notifyAdminEvent("Proje güncellendi", updatedProject.title);
    return { success: true, data: updatedProject };
  } catch (error: any) {
    console.error("Failed to update project:", error);
    return { success: false, error: error.message || "Failed to update project." };
  }
}

export async function deleteProject(id: string) {
  try {
    await checkAuth();
    await prisma.project.delete({
      where: { id },
    });

    revalidatePath("/");
    await notifyAdminEvent("Proje silindi", `id: ${id}`);
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete project:", error);
    return { success: false, error: error.message || "Failed to delete project." };
  }
}
