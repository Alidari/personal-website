"use server";

import { prisma } from "@/lib/db";
import { verifySession } from "@/lib/auth";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { notifyAdminEvent } from "@/lib/notify";

const blogSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required").regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens"),
  summary: z.string().min(1, "Summary is required"),
  content: z.string().min(1, "Content is required"),
  coverImage: z.string().nullable().optional(),
  tags: z.array(z.string()),
  status: z.enum(["Draft", "Published"]),
  publishedAt: z.string().nullable().optional(),
});

async function checkAuth() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("admin-session")?.value;
  if (!sessionCookie) throw new Error("Unauthorized. Admin session required.");
  
  const session = await verifySession(sessionCookie);
  if (!session) throw new Error("Unauthorized. Expired session.");
  return session;
}

export async function getBlogs() {
  try {
    return await prisma.blog.findMany({
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Failed to fetch blogs:", error);
    return [];
  }
}

export async function getPublishedBlogs() {
  try {
    return await prisma.blog.findMany({
      where: { status: "Published" },
      orderBy: { publishedAt: "desc" },
    });
  } catch (error) {
    console.error("Failed to fetch published blogs:", error);
    return [];
  }
}

export async function getBlogBySlug(slug: string) {
  try {
    return await prisma.blog.findUnique({
      where: { slug },
    });
  } catch (error) {
    console.error(`Failed to fetch blog by slug ${slug}:`, error);
    return null;
  }
}

export async function createBlog(rawData: z.infer<typeof blogSchema>) {
  try {
    await checkAuth();
    const data = blogSchema.parse(rawData);

    // Check slug uniqueness
    const existing = await prisma.blog.findUnique({
      where: { slug: data.slug },
    });
    if (existing) {
      return { success: false, error: "A blog post with this slug already exists." };
    }

    const newBlog = await prisma.blog.create({
      data: {
        title: data.title,
        slug: data.slug,
        summary: data.summary,
        content: data.content,
        coverImage: data.coverImage,
        tags: data.tags,
        status: data.status,
        publishedAt: data.status === "Published" 
          ? (data.publishedAt && data.publishedAt.trim() !== "" ? new Date(data.publishedAt) : new Date()) 
          : null,
      },
    });

    revalidatePath("/blog");
    revalidatePath(`/blog/${data.slug}`);
    revalidatePath("/");

    await notifyAdminEvent("Blog oluşturuldu", `${newBlog.title} → /blog/${newBlog.slug} [${newBlog.status}]`);
    return { success: true, data: newBlog };
  } catch (error: any) {
    console.error("Failed to create blog:", error);
    return { success: false, error: error.message || "Failed to create blog post." };
  }
}

export async function updateBlog(id: string, rawData: z.infer<typeof blogSchema>) {
  try {
    await checkAuth();
    const data = blogSchema.parse(rawData);

    // Check if slug is taken by another post
    const existing = await prisma.blog.findFirst({
      where: { 
        slug: data.slug,
        id: { not: id }
      },
    });
    if (existing) {
      return { success: false, error: "A blog post with this slug already exists." };
    }

    const currentBlog = await prisma.blog.findUnique({ where: { id } });
    if (!currentBlog) return { success: false, error: "Blog post not found." };

    const updatedBlog = await prisma.blog.update({
      where: { id },
      data: {
        title: data.title,
        slug: data.slug,
        summary: data.summary,
        content: data.content,
        coverImage: data.coverImage,
        tags: data.tags,
        status: data.status,
        publishedAt: data.status === "Published" 
          ? (data.publishedAt && data.publishedAt.trim() !== "" 
              ? new Date(data.publishedAt) 
              : (currentBlog.publishedAt ? currentBlog.publishedAt : new Date())) 
          : null,
      },
    });

    revalidatePath("/blog");
    revalidatePath(`/blog/${data.slug}`);
    revalidatePath(`/blog/${currentBlog.slug}`);
    revalidatePath("/");

    await notifyAdminEvent("Blog güncellendi", `${updatedBlog.title} → /blog/${updatedBlog.slug} [${updatedBlog.status}]`);
    return { success: true, data: updatedBlog };
  } catch (error: any) {
    console.error("Failed to update blog:", error);
    return { success: false, error: error.message || "Failed to update blog post." };
  }
}

export async function deleteBlog(id: string) {
  try {
    await checkAuth();
    const blog = await prisma.blog.findUnique({ where: { id } });
    if (!blog) return { success: false, error: "Blog post not found." };

    await prisma.blog.delete({
      where: { id },
    });

    revalidatePath("/blog");
    revalidatePath(`/blog/${blog.slug}`);
    revalidatePath("/");

    await notifyAdminEvent("Blog silindi", `${blog.title} (/blog/${blog.slug})`);
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete blog:", error);
    return { success: false, error: error.message || "Failed to delete blog post." };
  }
}
