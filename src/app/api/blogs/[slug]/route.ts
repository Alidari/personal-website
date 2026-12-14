import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";
import { verifySession } from "@/lib/auth";

async function hasAdminSession(): Promise<boolean> {
  const token = (await cookies()).get("admin-session")?.value;
  return token ? (await verifySession(token)) !== null : false;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const blog = await prisma.blog.findUnique({
      where: { slug },
    });

    if (!blog || (blog.status !== "Published" && !(await hasAdminSession()))) {
      return NextResponse.json(
        { success: false, error: `Blog with slug '${slug}' not found` },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: blog });
  } catch (error: any) {
    console.error("GET /api/blogs/[slug] error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch blog" },
      { status: 500 }
    );
  }
}
