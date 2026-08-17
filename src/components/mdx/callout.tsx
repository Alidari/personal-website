import React from "react";
import { 
  Info, 
  Lightbulb, 
  AlertTriangle, 
  AlertOctagon, 
  PenTool, 
  CheckCircle2,
  Bookmark,
  Terminal,
  Quote
} from "lucide-react";
import { cn } from "@/lib/utils";

export type CalloutType = "note" | "tip" | "warning" | "danger" | "insight" | "author" | "success";

interface CalloutProps {
  type?: CalloutType;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

const calloutConfig: Record<CalloutType, {
  icon: React.ElementType;
  containerClass: string;
  iconClass: string;
  titleClass: string;
  badgeClass: string;
  defaultTitle: string;
}> = {
  insight: {
    icon: PenTool,
    containerClass: "bg-zinc-100/80 dark:bg-zinc-900/60 border-zinc-300/80 dark:border-zinc-800/90 text-foreground",
    iconClass: "text-foreground/80 dark:text-zinc-300",
    titleClass: "text-foreground font-mono text-xs uppercase tracking-wider font-semibold",
    badgeClass: "bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700",
    defaultTitle: "Yazar Notu",
  },
  author: {
    icon: Bookmark,
    containerClass: "bg-zinc-100/80 dark:bg-zinc-900/60 border-zinc-300/80 dark:border-zinc-800/90 text-foreground",
    iconClass: "text-foreground/80 dark:text-zinc-300",
    titleClass: "text-foreground font-mono text-xs uppercase tracking-wider font-semibold",
    badgeClass: "bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700",
    defaultTitle: "Yazar Notu",
  },
  note: {
    icon: Info,
    containerClass: "bg-blue-500/5 dark:bg-blue-950/20 border-blue-500/20 dark:border-blue-800/40 text-foreground",
    iconClass: "text-blue-600 dark:text-blue-400",
    titleClass: "text-blue-700 dark:text-blue-300 font-mono text-xs uppercase tracking-wider font-semibold",
    badgeClass: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20",
    defaultTitle: "Not",
  },
  tip: {
    icon: Lightbulb,
    containerClass: "bg-amber-500/5 dark:bg-amber-950/20 border-amber-500/20 dark:border-amber-800/40 text-foreground",
    iconClass: "text-amber-600 dark:text-amber-400",
    titleClass: "text-amber-700 dark:text-amber-300 font-mono text-xs uppercase tracking-wider font-semibold",
    badgeClass: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
    defaultTitle: "İpucu",
  },
  warning: {
    icon: AlertTriangle,
    containerClass: "bg-orange-500/5 dark:bg-orange-950/20 border-orange-500/20 dark:border-orange-800/40 text-foreground",
    iconClass: "text-orange-600 dark:text-orange-400",
    titleClass: "text-orange-700 dark:text-orange-300 font-mono text-xs uppercase tracking-wider font-semibold",
    badgeClass: "bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/20",
    defaultTitle: "Dikkat",
  },
  danger: {
    icon: AlertOctagon,
    containerClass: "bg-rose-500/5 dark:bg-rose-950/20 border-rose-500/20 dark:border-rose-800/40 text-foreground",
    iconClass: "text-rose-600 dark:text-rose-400",
    titleClass: "text-rose-700 dark:text-rose-300 font-mono text-xs uppercase tracking-wider font-semibold",
    badgeClass: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20",
    defaultTitle: "Kritik",
  },
  success: {
    icon: CheckCircle2,
    containerClass: "bg-emerald-500/5 dark:bg-emerald-950/20 border-emerald-500/20 dark:border-emerald-800/40 text-foreground",
    iconClass: "text-emerald-600 dark:text-emerald-400",
    titleClass: "text-emerald-700 dark:text-emerald-300 font-mono text-xs uppercase tracking-wider font-semibold",
    badgeClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
    defaultTitle: "Başarılı",
  },
};

export function Callout({
  type = "note",
  title,
  children,
  className,
}: CalloutProps) {
  const config = calloutConfig[type] || calloutConfig.note;
  const Icon = config.icon;
  const displayTitle = title ?? config.defaultTitle;

  return (
    <div
      className={cn(
        "my-7 rounded-2xl border p-5 text-sm leading-relaxed backdrop-blur-xs transition-all shadow-xs relative overflow-hidden",
        config.containerClass,
        className
      )}
    >
      <div className="flex items-center gap-2.5 mb-2.5 pb-2 border-b border-border/40">
        <div className="p-1 rounded-md bg-background/80 border border-border/60 shrink-0">
          <Icon className={cn("size-3.5", config.iconClass)} />
        </div>
        {displayTitle && (
          <span className={cn("tracking-wider", config.titleClass)}>
            {displayTitle}
          </span>
        )}
      </div>
      <div className="text-foreground/85 dark:text-foreground/80 font-normal leading-relaxed text-[14px] sm:text-[14.5px] [&>p]:m-0 [&>p+p]:mt-2.5">
        {children}
      </div>
    </div>
  );
}
