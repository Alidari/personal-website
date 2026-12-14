import { prisma } from "@/lib/db";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { formatDate } from "@/lib/utils";
import { DATA } from "@/data/resume";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { mdxComponents } from "@/mdx-components";
import Link from "next/link";
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  Clock, 
  Twitter, 
  Linkedin, 
  Link2,
  BookOpen
} from "lucide-react";
import ReadingProgress from "@/components/reading-progress";
import BlogTableOfContents from "@/components/blog-table-of-contents";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// Cover images can be absolute (e.g. Unsplash) or site-relative (/uploads/...)
function toAbsoluteUrl(src: string): string {
  if (/^https?:\/\//i.test(src)) return src;
  return `${DATA.url}${src.startsWith("/") ? "" : "/"}${src}`;
}

// Posts are mostly English; detect Turkish ones so lang/locale are correct
function isTurkish(text: string): boolean {
  return /[çğıöşüÇĞİÖŞÜ]/.test(text);
}

export async function generateStaticParams() {
  const posts = await prisma.blog.findMany({
    where: { status: "Published" },
    select: { slug: true },
  });
  return posts.map((post: any) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{
    slug: string;
  }>;
}): Promise<Metadata | undefined> {
  const { slug } = await params;
  const post = await prisma.blog.findFirst({
    where: { slug, status: "Published" },
  });

  if (!post) {
    return undefined;
  }

  let {
    title,
    publishedAt,
    summary: description,
    coverImage: image,
  } = post;

  const publishedTime = publishedAt ? publishedAt.toISOString() : undefined;
  const imageUrl = image ? toAbsoluteUrl(image) : `${DATA.url}/images/site_main_cover.jpg`;
  const url = `${DATA.url}/blog/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime,
      modifiedTime: post.updatedAt.toISOString(),
      authors: [DATA.name],
      url,
      locale: isTurkish(`${title} ${description}`) ? "tr_TR" : "en_US",
      images: [{ url: imageUrl }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

function getReadingTime(text: string): string {
  const wordsPerMinute = 200;
  const numberOfWords = text.split(/\s/g).length;
  const minutes = Math.ceil(numberOfWords / wordsPerMinute) || 1;
  return `${minutes} min read`;
}

export default async function Blog({
  params,
}: {
  params: Promise<{
    slug: string;
  }>;
}) {
  const { slug } = await params;
  const sortedPosts = await prisma.blog.findMany({
    where: { status: "Published" },
    orderBy: { publishedAt: "desc" },
  });

  const currentIndex = sortedPosts.findIndex(
    (p: any) => p.slug === slug
  );

  // Only published posts are publicly viewable; drafts return 404
  const post = currentIndex !== -1 ? sortedPosts[currentIndex] : null;
  if (!post) {
    notFound();
  }
  const lang = isTurkish(`${post.title} ${post.summary}`) ? "tr" : "en";

  const previousPost = currentIndex > 0 ? sortedPosts[currentIndex - 1] : null;
  const nextPost = currentIndex < sortedPosts.length - 1 ? sortedPosts[currentIndex + 1] : null;

  const getSlug = (p: any) => p.slug;
  const postUrl = `${DATA.url}/blog/${slug}`;
  const shareText = `Read "${post.title}" by @Alidari`;

  const jsonLdContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    description: post.summary,
    inLanguage: lang,
    image: post.coverImage
      ? toAbsoluteUrl(post.coverImage)
      : `${DATA.url}/images/site_main_cover.jpg`,
    url: `${DATA.url}/blog/${slug}`,
    author: {
      "@type": "Person",
      name: DATA.name,
      url: DATA.url,
    },
  }).replace(/</g, "\\u003c");

  return (
    <section id="blog" lang={lang} className="max-w-4xl mx-auto w-full select-text relative">
      <ReadingProgress />
      <BlogTableOfContents />
      
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: jsonLdContent,
        }}
      />

      {/* Navigation & Back Link */}
      <div className="flex justify-between items-center mb-6">
        <Link 
          href="/blog" 
          className="text-xs text-muted-foreground hover:text-foreground transition-all border border-border/60 hover:border-border rounded-xl px-3.5 py-2 inline-flex items-center gap-1.5 bg-background shadow-xs group" 
          aria-label="Back to Blog"
        >
          <ChevronLeft className="size-3.5 group-hover:-translate-x-0.5 transition-transform" />
          Back to feed
        </Link>
        
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground font-mono font-medium mr-1 select-none">SHARE</span>
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(postUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 border border-border/60 hover:border-primary/20 hover:text-primary rounded-xl transition-all bg-background text-muted-foreground"
            aria-label="Share on X"
          >
            <Twitter className="size-3.5" />
          </a>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 border border-border/60 hover:border-primary/20 hover:text-primary rounded-xl transition-all bg-background text-muted-foreground"
            aria-label="Share on LinkedIn"
          >
            <Linkedin className="size-3.5" />
          </a>
        </div>
      </div>

      {/* Hero Title & Sub-header */}
      <div className="flex flex-col gap-4">
        <h1 className="title font-bold text-3xl sm:text-4xl md:text-5xl tracking-tighter leading-tight text-foreground">
          {post.title}
        </h1>
        
        {/* Author Bio & Read Telemetry */}
        <div className="flex items-center gap-3 py-2 border-y border-border/40 my-1 justify-between flex-wrap">
          <div className="flex items-center gap-3">
            <Avatar className="size-9 border ring-1 ring-border shadow-xs">
              <AvatarImage alt={DATA.name} src={DATA.avatarUrl} />
              <AvatarFallback>{DATA.initials}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-foreground leading-none">{DATA.name}</span>
              <span className="text-[9px] text-muted-foreground font-mono leading-none">Author • Developer</span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-[10px] text-muted-foreground font-mono">
            <span className="flex items-center gap-1.5">
              <Calendar className="size-3 text-muted-foreground/60" />
              {post.publishedAt ? formatDate(post.publishedAt) : ""}
            </span>
            <span className="size-1 rounded-full bg-border" />
            <span className="flex items-center gap-1.5">
              <Clock className="size-3 text-muted-foreground/60" />
              {getReadingTime(post.content)}
            </span>
          </div>
        </div>
      </div>

      {/* Featured Cover Image */}
      {post.coverImage && (
        <div className="w-full aspect-video md:aspect-[21/10] rounded-2xl overflow-hidden mt-6 mb-8 border border-border/60 shadow-xs relative">
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* MDX Content prose */}
      <article className="prose prose-zinc dark:prose-invert max-w-none text-pretty font-sans leading-relaxed text-muted-foreground mt-8 text-[15px] sm:text-base">
        <MDXRemote 
          source={post.content} 
          components={mdxComponents} 
          options={{
            mdxOptions: {
              remarkPlugins: [remarkGfm],
            },
          }}
        />
      </article>

      {/* Post Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-10 pt-6 border-t border-border/40">
          {post.tags.map((t: string) => (
            <span 
              key={t}
              className="text-[9px] font-bold bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 px-2.5 py-1 rounded-md font-mono"
            >
              #{t}
            </span>
          ))}
        </div>
      )}

      {/* Navigation bottom cards */}
      <nav className="mt-12 pt-8 border-t border-border/60">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {previousPost ? (
            <Link
              href={`/blog/${getSlug(previousPost)}`}
              className="group flex flex-col gap-2 p-5 rounded-2xl border border-border/60 hover:border-primary/20 hover:bg-accent/10 transition-all duration-300 bg-card hover:shadow-md"
            >
              <span className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-muted-foreground leading-none">
                <ChevronLeft className="size-3 group-hover:-translate-x-0.5 transition-transform" />
                Previous Article
              </span>
              <span className="text-xs sm:text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2">
                {previousPost.title}
              </span>
            </Link>
          ) : (
            <div className="border border-border/40 border-dashed rounded-2xl p-5 flex flex-col items-center justify-center text-center opacity-60">
              <BookOpen className="size-5 text-muted-foreground/40 mb-1" />
              <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-wider">Beginning of feed</span>
            </div>
          )}

          {nextPost ? (
            <Link
              href={`/blog/${getSlug(nextPost)}`}
              className="group flex flex-col gap-2 p-5 rounded-2xl border border-border/60 hover:border-primary/20 hover:bg-accent/10 transition-all duration-300 bg-card hover:shadow-md text-right items-end"
            >
              <span className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-muted-foreground leading-none">
                Next Article
                <ChevronRight className="size-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
              <span className="text-xs sm:text-sm font-bold text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2">
                {nextPost.title}
              </span>
            </Link>
          ) : (
            <div className="border border-border/40 border-dashed rounded-2xl p-5 flex flex-col items-center justify-center text-center opacity-60">
              <BookOpen className="size-5 text-muted-foreground/40 mb-1" />
              <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-wider">End of feed</span>
            </div>
          )}
        </div>
      </nav>
    </section>
  );
}
