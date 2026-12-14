import { prisma } from "@/lib/db";
import type { Metadata } from "next";
import BlogListing from "@/components/blog-listing";

export const metadata: Metadata = {
  title: "Blog",
  description: "Thoughts on software development, life, and more.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog",
    description: "Thoughts on software development, life, and more.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog",
    description: "Thoughts on software development, life, and more.",
  },
};

export default async function BlogPage() {
  const posts = await prisma.blog.findMany({
    where: {
      status: "Published",
    },
    orderBy: {
      publishedAt: "desc",
    },
  });

  return (
    <section id="blog" className="py-6 max-w-5xl mx-auto w-full select-none">
      <BlogListing initialPosts={posts} />
    </section>
  );
}
