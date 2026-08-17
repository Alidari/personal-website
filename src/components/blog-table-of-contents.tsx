"use client";

import { useState, useEffect, useCallback } from "react";
import { Compass, X, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface TocItem {
  id: string;
  text: string;
}

function slugifyTurkish(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function BlogTableOfContents() {
  const [headings, setHeadings] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  // Extract main h2 headings from DOM on mount
  useEffect(() => {
    const article = document.querySelector("article");
    if (!article) return;

    // Target main h2 sections for a clean, non-bloated table of contents
    const headingElements = article.querySelectorAll("h2");
    const items: TocItem[] = [];
    const usedIds = new Map<string, number>();

    headingElements.forEach((el, index) => {
      const text = el.textContent || "";
      const lower = text.toLowerCase().trim();

      // Skip the inline "İçindekiler" or preamble headings
      if (
        lower.includes("içindekiler") ||
        lower.includes("table of contents") ||
        lower.includes("optimizasyon özeti") ||
        lower.includes("yazar notu")
      ) {
        return;
      }

      let baseId = el.id || slugifyTurkish(text) || `section-${index}`;
      let finalId = baseId;
      
      // Ensure unique IDs across all headings
      const count = usedIds.get(baseId) || 0;
      if (count > 0) {
        finalId = `${baseId}-${count}`;
      }
      usedIds.set(baseId, count + 1);

      el.id = finalId;
      el.classList.add("scroll-mt-24");

      items.push({
        id: finalId,
        text: text.trim(),
      });
    });

    setHeadings(items);
  }, []);

  // Scroll listener for visibility (appear after section 1) and active heading tracking
  useEffect(() => {
    if (headings.length === 0) return;

    const handleScroll = () => {
      const scrollY = window.scrollY;

      // Determine visibility: appear when scrolling near/past section 1
      const firstHeadingEl = document.getElementById(headings[0]?.id);
      if (firstHeadingEl) {
        const firstHeadingTop = firstHeadingEl.getBoundingClientRect().top + scrollY;
        setIsVisible(scrollY >= firstHeadingTop - 250);
      } else {
        setIsVisible(scrollY > 400);
      }

      // Find active section
      const headingElements = headings
        .map((h) => ({ id: h.id, el: document.getElementById(h.id) }))
        .filter((h): h is { id: string; el: HTMLElement } => h.el !== null);

      let currentActiveId = "";
      for (const { id, el } of headingElements) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 160) {
          currentActiveId = id;
        }
      }

      if (currentActiveId) {
        setActiveId(currentActiveId);
      } else if (headingElements.length > 0) {
        setActiveId(headingElements[0].id);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [headings]);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;

    const topOffset = 85;
    const elementPosition = el.getBoundingClientRect().top + window.scrollY;
    const offsetPosition = elementPosition - topOffset;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth",
    });

    setActiveId(id);
    setMobileOpen(false);
  }, []);

  if (headings.length === 0) return null;

  return (
    <>
      {/* Desktop Ultra-Minimal Left TOC (Smoothly appears after Section 1) */}
      <aside
        aria-label="Table of Contents"
        className={cn(
          "hidden xl:flex flex-col fixed left-4 2xl:left-14 top-28 z-20 w-52 2xl:w-60 select-none transition-all duration-300 pointer-events-none",
          isVisible
            ? "opacity-100 translate-x-0 pointer-events-auto"
            : "opacity-0 -translate-x-4 pointer-events-none"
        )}
      >
        <div className="text-[10px] font-mono font-semibold tracking-widest text-muted-foreground/60 uppercase mb-3 px-1">
          İçindekiler
        </div>

        {/* Minimal vertical guide line & links */}
        <nav className="relative border-l border-border/40 pl-3 space-y-2 text-xs">
          {headings.map((item, index) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={`${item.id}-${index}`}
                onClick={() => scrollToSection(item.id)}
                className={cn(
                  "block text-left transition-all duration-150 leading-snug cursor-pointer -ml-[13px] pl-[11px] border-l-2 py-0.5 w-full",
                  isActive
                    ? "border-primary text-foreground font-semibold"
                    : "border-transparent text-muted-foreground/60 hover:text-foreground/90 hover:border-border/60 font-normal"
                )}
              >
                <span className="line-clamp-2">{item.text}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Minimal Pill Trigger */}
      <div
        className={cn(
          "xl:hidden fixed bottom-20 left-4 z-40 transition-all duration-300",
          isVisible
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        )}
      >
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex items-center gap-1.5 rounded-full border border-border/80 bg-background/90 dark:bg-card/90 px-3.5 py-2 text-xs font-medium text-foreground shadow-md backdrop-blur-md hover:bg-accent/20 cursor-pointer active:scale-95 transition-all"
          aria-label="Toggle Table of Contents"
        >
          <Compass className="size-3.5 text-primary" />
          <span>İçindekiler</span>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div 
          className="xl:hidden fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-background/60 backdrop-blur-xs animate-fade-in"
          onClick={() => setMobileOpen(false)}
        >
          <div 
            className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-xl space-y-3 animate-scale-in max-h-[70vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border/50 pb-2.5">
              <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground font-semibold">
                İçindekiler
              </span>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:text-foreground"
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1 pr-1 scrollbar-thin">
              {headings.map((item, index) => {
                const isActive = activeId === item.id;
                return (
                  <button
                    key={`mobile-${item.id}-${index}`}
                    onClick={() => scrollToSection(item.id)}
                    className={cn(
                      "w-full text-left rounded-lg px-2.5 py-1.5 text-xs flex items-center justify-between transition-all cursor-pointer",
                      isActive
                        ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    )}
                  >
                    <span className="line-clamp-1">{item.text}</span>
                    <ChevronRight className="size-3 opacity-60 shrink-0 ml-1.5" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
