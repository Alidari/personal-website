import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { verifySession } from "@/lib/auth";
import { z } from "zod";
import { notifyAdminEvent } from "@/lib/notify";

const blogPayloadSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z
    .string()
    .min(1, "Slug is required")
    .regex(
      /^[a-z0-9-]+$/,
      "Slug must contain only lowercase letters, numbers, and hyphens"
    ),
  summary: z.string().min(1, "Summary is required"),
  content: z.string().min(1, "Content is required"),
  coverImage: z.string().nullable().optional(),
  tags: z.array(z.string()).default(["Engineering"]),
  status: z.enum(["Draft", "Published"]).default("Published"),
  publishedAt: z.string().nullable().optional(),
});

function constantTimeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

async function isAuthorized(req: NextRequest): Promise<boolean> {
  const secret = process.env.BLOG_API_SECRET || process.env.API_SECRET_KEY;

  // 1. Check Bearer token or x-api-key header
  const authHeader = req.headers.get("authorization");
  const apiKeyHeader = req.headers.get("x-api-key");

  let providedToken: string | null = null;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    providedToken = authHeader.substring(7).trim();
  } else if (apiKeyHeader) {
    providedToken = apiKeyHeader.trim();
  }

  if (secret && providedToken && constantTimeCompare(secret, providedToken)) {
    return true;
  }

  // 2. Check admin session cookie (for admin UI calls)
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("admin-session")?.value;
    if (sessionCookie) {
      const session = await verifySession(sessionCookie);
      if (session) return true;
    }
  } catch (e) {
    // ignore cookie verification error
  }

  return false;
}

// GET /api/blogs - List blogs
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const parsedLimit = parseInt(searchParams.get("limit") || "50", 10);
    const limit = Number.isNaN(parsedLimit) ? 50 : Math.min(Math.max(parsedLimit, 1), 100);

    const where: any = {};
    if (await isAuthorized(req)) {
      if (status) where.status = status;
    } else {
      // Drafts are only visible to authorized callers
      where.status = "Published";
    }

    const blogs = await prisma.blog.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      take: limit,
      select: {
        id: true,
        title: true,
        slug: true,
        summary: true,
        coverImage: true,
        tags: true,
        status: true,
        publishedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ success: true, count: blogs.length, data: blogs });
  } catch (error: any) {
    console.error("GET /api/blogs error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch blogs" },
      { status: 500 }
    );
  }
}

// POST /api/blogs - Create or Upsert blog post
export async function POST(req: NextRequest) {
  try {
    if (!(await isAuthorized(req))) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized. Valid BLOG_API_SECRET token or admin session required.",
        },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = blogPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: parsed.error.format(),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Check if post already exists
    const existing = await prisma.blog.findUnique({
      where: { slug: data.slug },
    });

    let publishedDate: Date | null = null;
    if (data.status === "Published") {
      if (data.publishedAt && data.publishedAt.trim() !== "") {
        publishedDate = new Date(data.publishedAt);
      } else if (existing?.publishedAt) {
        publishedDate = existing.publishedAt;
      } else {
        publishedDate = new Date();
      }
    }

    let result;
    let action: "created" | "updated";

    if (existing) {
      result = await prisma.blog.update({
        where: { slug: data.slug },
        data: {
          title: data.title,
          summary: data.summary,
          content: data.content,
          coverImage: data.coverImage,
          tags: data.tags,
          status: data.status,
          publishedAt: publishedDate,
        },
      });
      action = "updated";
    } else {
      result = await prisma.blog.create({
        data: {
          title: data.title,
          slug: data.slug,
          summary: data.summary,
          content: data.content,
          coverImage: data.coverImage,
          tags: data.tags,
          status: data.status,
          publishedAt: publishedDate,
        },
      });
      action = "created";
    }

    await notifyAdminEvent(
      action === "created" ? "Blog oluşturuldu (API)" : "Blog güncellendi (API)",
      `${result.title} → /blog/${result.slug} [${result.status}]`
    );

    // Revalidate Next.js cache for immediate update in production
    revalidatePath("/blog");
    revalidatePath(`/blog/${data.slug}`);
    revalidatePath("/");

    return NextResponse.json({
      success: true,
      action,
      message: `Blog post successfully ${action}`,
      data: {
        id: result.id,
        title: result.title,
        slug: result.slug,
        status: result.status,
        publishedAt: result.publishedAt,
        url: `/blog/${result.slug}`,
      },
    });
  } catch (error: any) {
    console.error("POST /api/blogs error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to publish blog post" },
      { status: 500 }
    );
  }
}

// DELETE /api/blogs - Delete blog by slug
export async function DELETE(req: NextRequest) {
  try {
    if (!(await isAuthorized(req))) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized. Valid BLOG_API_SECRET token or admin session required.",
        },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    let slug = searchParams.get("slug");

    if (!slug) {
      const body = await req.json().catch(() => ({}));
      slug = body?.slug;
    }

    if (!slug) {
      return NextResponse.json(
        { success: false, error: "Slug parameter is required to delete a post" },
        { status: 400 }
      );
    }

    const existing = await prisma.blog.findUnique({
      where: { slug },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: `Blog with slug '${slug}' not found.` },
        { status: 404 }
      );
    }

    await prisma.blog.delete({
      where: { slug },
    });
    await notifyAdminEvent("Blog silindi (API)", `${existing.title} (/blog/${slug})`);

    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    revalidatePath("/");

    return NextResponse.json({
      success: true,
      message: `Blog '${slug}' deleted successfully.`,
    });
  } catch (error: any) {
    console.error("DELETE /api/blogs error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete blog post" },
      { status: 500 }
    );
  }
}
