"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { 
  Search, 
  BookOpen, 
  Calendar, 
  Clock, 
  ArrowUpRight, 
  ChevronRight, 
  X,
  Mail,
  Flame,
  ArrowRight,
  Loader2
} from "lucide-react";
import BlurFade from "@/components/magicui/blur-fade";
import { subscribeToNewsletter } from "@/app/actions/subscribers";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  coverImage: string | null;
  tags: string[];
  status: string;
  publishedAt: Date | string | null;
}

interface BlogListingProps {
  initialPosts: BlogPost[];
}

const PAGE_SIZE = 6;
const BLUR_FADE_DELAY = 0.03;

function getReadingTime(text: string): string {
  const wordsPerMinute = 200;
  const numberOfWords = text.split(/\s/g).length;
  const minutes = Math.ceil(numberOfWords / wordsPerMinute) || 1;
  return `${minutes} min read`;
}

function formatDate(dateValue: any) {
  if (!dateValue) return "";
  const d = new Date(dateValue);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function BlogListing({ initialPosts }: BlogListingProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [subscribedEmail, setSubscribedEmail] = useState("");
  const [subscribeStatus, setSubscribeStatus] = useState<"idle" | "loading" | "success">("idle");
  
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut listener to focus search on '/'
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== searchInputRef.current) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Reset pagination when search query or active tag changes
  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  const handleTagSelect = (tag: string | null) => {
    setSelectedTag(tag);
    setCurrentPage(1);
  };

  // Get all unique tags from published posts
  const allTags = Array.from(
    new Set(initialPosts.flatMap((post) => post.tags || []))
  ) as string[];

  // Filter posts based on text search and active tag
  const filteredPosts = initialPosts.filter((post) => {
    const matchesTag = !selectedTag || post.tags.includes(selectedTag);
    const matchesText = 
      !searchQuery ||
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTag && matchesText;
  });

  // Highlight first post as featured only when there is no search query or tag selection
  const isSearchOrFilterActive = !!searchQuery || !!selectedTag;
  
  const featuredPost = !isSearchOrFilterActive && filteredPosts.length > 0
    ? filteredPosts[0]
    : null;

  // Split remaining posts
  const listablePosts = featuredPost
    ? filteredPosts.slice(1)
    : filteredPosts;

  // Paginated elements
  const totalPages = Math.ceil(listablePosts.length / PAGE_SIZE) || 1;
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedPosts = listablePosts.slice(startIndex, startIndex + PAGE_SIZE);

  const handleSubscribeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subscribedEmail) return;
    setSubscribeStatus("loading");
    try {
      const res = await subscribeToNewsletter(subscribedEmail);
      if (res.success) {
        setSubscribeStatus("success");
        setSubscribedEmail("");
        setTimeout(() => setSubscribeStatus("idle"), 4000);
      } else {
        setSubscribeStatus("idle");
        alert(res.error || "Subscription failed");
      }
    } catch (err) {
      setSubscribeStatus("idle");
      console.error(err);
      alert("An unexpected error occurred.");
    }
  };

  return (
    <div className="space-y-10 w-full select-none">
      
      {/* Blog Hero Header */}
      <BlurFade delay={BLUR_FADE_DELAY}>
        <div className="space-y-3.5">
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl flex items-center gap-3">
            <BookOpen className="size-7.5 text-primary" />
            Dev Publication
            <span className="bg-primary/10 border border-primary/10 rounded-full px-3 py-0.5 text-xs text-primary font-mono tracking-wide leading-none">
              {filteredPosts.length} posts
            </span>
          </h1>
          <p className="text-muted-foreground text-sm max-w-lg leading-relaxed">
            Technical writing on Full-Stack Next.js architectures, database firewalls, automated devops workflows, systems engineering, and AI integrations.
          </p>
        </div>
      </BlurFade>

      {/* Interactive Search input & Tag Category pills */}
      <div className="space-y-6">
        <BlurFade delay={BLUR_FADE_DELAY * 1.5}>
          <div className="relative group max-w-md w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/60 group-focus-within:text-primary transition-colors" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="h-10 w-full pl-10 pr-12 rounded-xl border border-border/80 bg-background/50 backdrop-blur-md text-xs placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary transition-all shadow-xs"
            />
            {searchQuery ? (
              <button
                onClick={() => handleSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
                aria-label="Clear search"
              >
                <X className="size-3.5" />
              </button>
            ) : (
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none select-none hidden sm:flex items-center gap-0.5 border border-border bg-muted/60 px-1.5 py-0.5 rounded-md font-mono text-[9px] text-muted-foreground leading-none">
                /
              </div>
            )}
          </div>
        </BlurFade>

        {allTags.length > 0 && (
          <BlurFade delay={BLUR_FADE_DELAY * 1.8}>
            <div className="flex flex-wrap gap-2 border-b border-border/60 pb-5">
              <button 
                onClick={() => handleTagSelect(null)}
                className={`text-xs px-3.5 py-1.5 rounded-full border transition-all duration-200 cursor-pointer ${
                  !selectedTag 
                    ? "bg-primary text-primary-foreground border-primary font-bold shadow-sm" 
                    : "bg-transparent text-muted-foreground border-border/60 hover:text-foreground hover:border-border"
                }`}
              >
                All Topics
              </button>
              {allTags.map((tag: string) => {
                const totalMatchingTag = initialPosts.filter(p => p.tags && p.tags.includes(tag)).length;
                return (
                  <button
                    key={tag}
                    onClick={() => handleTagSelect(tag)}
                    className={`text-xs px-3.5 py-1.5 rounded-full border transition-all duration-200 cursor-pointer ${
                      selectedTag === tag
                        ? "bg-primary text-primary-foreground border-primary font-bold shadow-sm"
                        : "bg-transparent text-muted-foreground border-border/60 hover:text-foreground hover:border-border"
                    }`}
                  >
                    #{tag}
                    <span className={`ml-1.5 text-[9px] font-normal opacity-80 font-mono`}>
                      ({totalMatchingTag})
                    </span>
                  </button>
                );
              })}
            </div>
          </BlurFade>
        )}
      </div>

      {/* Featured Article Layout */}
      {featuredPost && (
        <BlurFade delay={BLUR_FADE_DELAY * 2.2}>
          <Link
            href={`/blog/${featuredPost.slug}`}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center border border-border/60 p-5 rounded-2xl bg-card hover:bg-accent/10 hover:shadow-lg dark:hover:shadow-[0_8px_30px_rgba(255,255,255,0.015)] transition-all duration-300 shadow-sm group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 relative overflow-hidden"
          >
            {/* Featured Visual Cover */}
            <div className="aspect-video w-full rounded-xl bg-muted overflow-hidden relative border border-border/10 flex items-center justify-center shrink-0 shadow-inner">
              {featuredPost.coverImage ? (
                <img
                  src={featuredPost.coverImage}
                  alt={featuredPost.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
                />
              ) : (
                <span className="text-sm text-muted-foreground font-mono">Ali Dari Dev</span>
              )}
              <span className="absolute top-3 left-3 text-[8px] font-bold tracking-widest uppercase font-mono bg-primary border border-primary/20 text-primary-foreground px-2.5 py-1 rounded-md shadow-sm">
                FEATURED WRITING
              </span>
            </div>

            {/* Featured Post details */}
            <div className="flex flex-col gap-3 min-w-0">
              <div className="flex items-center gap-3 text-[10px] text-muted-foreground font-mono leading-none">
                <span className="flex items-center gap-1">
                  <Calendar className="size-3 text-muted-foreground/60" />
                  {formatDate(featuredPost.publishedAt)}
                </span>
                <span className="size-1 rounded-full bg-border" />
                <span className="flex items-center gap-1">
                  <Clock className="size-3 text-muted-foreground/60" />
                  {getReadingTime(featuredPost.content)}
                </span>
              </div>

              <h2 className="text-xl font-bold tracking-tight text-foreground group-hover:text-primary transition-colors flex items-start gap-1.5 justify-between">
                <span>{featuredPost.title}</span>
                <ArrowUpRight className="size-4 shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 mt-1" />
              </h2>

              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                {featuredPost.summary}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {featuredPost.tags.map((t: string) => (
                  <span 
                    key={t}
                    className="text-[9px] font-semibold bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 px-2 py-0.5 rounded-md font-mono"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        </BlurFade>
      )}

      {/* Grid List of filtered Articles */}
      {filteredPosts.length > 0 ? (
        <div className="space-y-8">
          {paginatedPosts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {paginatedPosts.map((post, id) => {
                return (
                  <BlurFade delay={BLUR_FADE_DELAY * 2.5 + id * 0.05} key={post.slug}>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="flex flex-col h-full border border-border/60 hover:border-primary/20 rounded-2xl overflow-hidden hover:shadow-lg dark:hover:shadow-[0_8px_30px_rgba(255,255,255,0.015)] cursor-pointer transition-all duration-300 bg-card hover:bg-accent/10 shadow-xs group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
                    >
                      {/* Cover Image */}
                      <div className="aspect-video w-full overflow-hidden bg-muted relative shrink-0 border-b border-border/10 flex items-center justify-center">
                        {post.coverImage ? (
                          <img 
                            src={post.coverImage} 
                            alt={post.title} 
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
                          />
                        ) : (
                          <span className="text-xs text-muted-foreground font-mono">Ali Dari Dev</span>
                        )}
                        {post.tags && post.tags[0] && (
                          <span className="absolute bottom-2.5 left-2.5 text-[8px] font-bold tracking-wider uppercase font-mono bg-black/60 backdrop-blur-md border border-white/10 text-white px-2 py-0.5 rounded-full">
                            #{post.tags[0]}
                          </span>
                        )}
                      </div>

                      {/* Content details */}
                      <div className="p-5 flex flex-col gap-2.5 flex-grow min-w-0">
                        <div className="flex items-center justify-between text-[9px] text-muted-foreground font-mono leading-none">
                          <span className="flex items-center gap-1">
                            <Calendar className="size-3 text-muted-foreground/40" />
                            {formatDate(post.publishedAt)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="size-3 text-muted-foreground/40" />
                            {getReadingTime(post.content)}
                          </span>
                        </div>

                        <h4 className="font-bold text-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors flex items-center justify-between gap-2 pr-2">
                          <span>{post.title}</span>
                          <ChevronRight className="size-4 shrink-0 text-muted-foreground opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                        </h4>
                        
                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed flex-grow">
                          {post.summary}
                        </p>

                        <div className="flex flex-wrap gap-1.5 pt-1 mt-auto">
                          {post.tags.map((t: string) => (
                            <span 
                              key={t}
                              className="text-[8px] font-semibold bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 px-2 py-0.5 rounded-md font-mono"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </Link>
                  </BlurFade>
                );
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <BlurFade delay={BLUR_FADE_DELAY * 3}>
              <div className="flex gap-3 flex-row items-center justify-between border-t border-border/80 pt-6 mt-4">
                <div className="text-xs text-muted-foreground font-mono">
                  Page {currentPage} of {totalPages}
                </div>
                <div className="flex gap-2 sm:justify-end">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="h-8 w-fit px-3 flex items-center justify-center text-xs font-bold border border-border rounded-xl hover:bg-accent/60 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="h-8 w-fit px-3 flex items-center justify-center text-xs font-bold border border-border rounded-xl hover:bg-accent/60 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
                  >
                    Next
                  </button>
                </div>
              </div>
            </BlurFade>
          )}

          {/* Sleek Dev Newsletter CTA Widget */}
          <BlurFade delay={BLUR_FADE_DELAY * 3.5}>
            <div className="border border-border/60 bg-linear-to-b from-card to-background rounded-2xl p-6 relative overflow-hidden flex flex-col sm:flex-row gap-5 items-center justify-between shadow-xs">
              <div className="space-y-1.5 text-center sm:text-left min-w-0">
                <h4 className="text-sm font-bold flex items-center gap-2 justify-center sm:justify-start">
                  <Flame className="size-4 text-orange-500 fill-orange-500/20" />
                  Subscribe to Dev Letters
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Join other software engineers. I write deep, detailed guides on Next.js structures, systems, and security. No spam, ever.
                </p>
              </div>

              {subscribeStatus === "success" ? (
                <div className="text-xs text-emerald-500 font-medium font-mono border border-emerald-500/20 bg-emerald-500/5 px-4 py-2.5 rounded-xl text-center w-full sm:w-auto animate-fade-in">
                  ✓ Subscribed! Thank you.
                </div>
              ) : (
                <form onSubmit={handleSubscribeSubmit} className="flex gap-2 w-full sm:w-auto max-w-xs shrink-0">
                  <div className="relative flex-1 min-w-0">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground/60" />
                    <input
                      required
                      type="email"
                      placeholder="you@email.com"
                      value={subscribedEmail}
                      onChange={(e) => setSubscribedEmail(e.target.value)}
                      className="h-9 w-full pl-9 pr-3 rounded-lg border border-border/80 bg-background text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary transition-all"
                    />
                  </div>
                  <button
                    disabled={subscribeStatus === "loading"}
                    type="submit"
                    className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors shrink-0 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    {subscribeStatus === "loading" ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <>
                        Subscribe
                        <ArrowRight className="size-3" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </BlurFade>

        </div>
      ) : (
        <BlurFade delay={BLUR_FADE_DELAY * 2}>
          <div className="flex flex-col items-center justify-center py-16 px-4 border border-dashed border-border rounded-2xl bg-accent/5">
            <BookOpen className="size-8 text-muted-foreground/30 mb-3 animate-pulse" />
            <p className="text-sm font-semibold text-muted-foreground">
              No matching articles found.
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1 text-center">
              Try adjusting your search criteria, or select another tag pill.
            </p>
            <button 
              onClick={() => { setSearchQuery(""); setSelectedTag(null); }}
              className="mt-4 text-xs font-semibold text-primary hover:underline"
            >
              Reset all filters
            </button>
          </div>
        </BlurFade>
      )}
    </div>
  );
}
