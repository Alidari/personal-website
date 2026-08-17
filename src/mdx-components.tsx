import { CodeBlock } from "@/components/mdx/code-block";
import { MediaContainer } from "@/components/mdx/media-container";
import { Callout } from "@/components/mdx/callout";
import { MetricCard, MetricGrid } from "@/components/mdx/metric-card";
import { Steps, Step } from "@/components/mdx/step-timeline";
import { Checklist, ChecklistItem } from "@/components/mdx/checklist";
import type { ComponentProps } from "react";

type CodeProps = ComponentProps<"code"> & {
  "data-language"?: string;
};

function getTextContent(node: React.ReactNode): string {
  if (!node) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(getTextContent).join("");
  if (typeof node === "object" && "props" in node && (node as any).props?.children) {
    return getTextContent((node as any).props.children);
  }
  return "";
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\u00C0-\u024F\u1E00-\u1EFF\u0400-\u04FF\u0100-\u017F\u0180-\u024F\u00A0-\u00FF\u0130\u0131\u011E\u011F\u015E\u015F\u00C7\u00E7\u00D6\u00F6\u00DC\u00FC0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function slugifyAscii(text: string): string {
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

export const mdxComponents = {
  MediaContainer,
  Callout,
  MetricCard,
  MetricGrid,
  Steps,
  Step,
  Checklist,
  ChecklistItem,
  h2: ({ children, id, ...props }: ComponentProps<"h2">) => {
    const text = getTextContent(children);
    const unicodeId = id || slugifyHeading(text);
    const asciiId = slugifyAscii(text);
    return (
      <h2
        id={unicodeId}
        className="scroll-mt-24 group relative"
        {...props}
      >
        {asciiId && asciiId !== unicodeId && (
          <span id={asciiId} className="absolute -top-24" aria-hidden="true" />
        )}
        {children}
      </h2>
    );
  },
  h3: ({ children, id, ...props }: ComponentProps<"h3">) => {
    const text = getTextContent(children);
    const unicodeId = id || slugifyHeading(text);
    const asciiId = slugifyAscii(text);
    return (
      <h3
        id={unicodeId}
        className="scroll-mt-24 group relative"
        {...props}
      >
        {asciiId && asciiId !== unicodeId && (
          <span id={asciiId} className="absolute -top-24" aria-hidden="true" />
        )}
        {children}
      </h3>
    );
  },
  pre: (props: ComponentProps<"pre">) => <CodeBlock {...props} />,
  hr: (props: ComponentProps<"hr">) => (
    <div className="my-10 flex w-full items-center" {...props}>
      <div
        className="flex-1 h-px bg-border"
        style={{
          maskImage:
            "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
          WebkitMaskImage:
            "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
        }}
      />
    </div>
  ),
  table: (props: ComponentProps<"table">) => (
    <div className="my-8 w-full overflow-hidden rounded-2xl border border-border/80 bg-card/40 shadow-xs backdrop-blur-xs">
      <div className="w-full overflow-x-auto">
        <table
          className="m-0! w-full min-w-full border-collapse text-left text-sm"
          {...props}
        />
      </div>
    </div>
  ),
  thead: (props: ComponentProps<"thead">) => (
    <thead className="border-b border-border/80 bg-muted/60" {...props} />
  ),
  tbody: (props: ComponentProps<"tbody">) => (
    <tbody className="divide-y divide-border/40" {...props} />
  ),
  tr: (props: ComponentProps<"tr">) => (
    <tr className="transition-colors hover:bg-muted/30" {...props} />
  ),
  th: (props: ComponentProps<"th">) => (
    <th
      className="px-5 py-3.5 sm:px-6 sm:py-4 text-xs font-semibold uppercase tracking-wider text-foreground font-mono text-left whitespace-nowrap first:pl-5 sm:first:pl-6 last:pr-5 sm:last:pr-6"
      {...props}
    />
  ),
  td: (props: ComponentProps<"td">) => (
    <td
      className="px-5 py-3.5 sm:px-6 sm:py-4 text-sm text-muted-foreground/90 align-middle leading-relaxed first:pl-5 sm:first:pl-6 last:pr-5 sm:last:pr-6"
      {...props}
    />
  ),
  code: ({ children, ...props }: CodeProps) => {
    if (props["data-language"]) {
      return <code {...props}>{children}</code>;
    }
    return (
      <code
        className="px-1.5 py-0.5 rounded-md bg-muted/60 dark:bg-muted/40 text-sm font-mono text-foreground/90"
        {...props}
      >
        {children}
      </code>
    );
  },
} as const;

