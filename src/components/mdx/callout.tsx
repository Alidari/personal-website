import React from "react";
import { 
  Info, 
  Lightbulb, 
  AlertTriangle, 
  AlertOctagon, 
  Sparkles, 
  CheckCircle2 
} from "lucide-react";
import { cn } from "@/lib/utils";

export type CalloutType = "note" | "tip" | "warning" | "danger" | "insight" | "success";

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
  defaultTitle: string;
}> = {
  note: {
    icon: Info,
    containerClass: "bg-blue-500/10 border-blue-500/30 text-blue-950 dark:text-blue-200",
    iconClass: "text-blue-500 dark:text-blue-400",
    titleClass: "text-blue-700 dark:text-blue-300",
    defaultTitle: "Note",
  },
  tip: {
    icon: Lightbulb,
    containerClass: "bg-amber-500/10 border-amber-500/30 text-amber-950 dark:text-amber-200",
    iconClass: "text-amber-500 dark:text-amber-400",
    titleClass: "text-amber-700 dark:text-amber-300",
    defaultTitle: "İpucu",
  },
  warning: {
    icon: AlertTriangle,
    containerClass: "bg-orange-500/10 border-orange-500/30 text-orange-950 dark:text-orange-200",
    iconClass: "text-orange-500 dark:text-orange-400",
    titleClass: "text-orange-700 dark:text-orange-300",
    defaultTitle: "Dikkat",
  },
  danger: {
    icon: AlertOctagon,
    containerClass: "bg-rose-500/10 border-rose-500/30 text-rose-950 dark:text-rose-200",
    iconClass: "text-rose-500 dark:text-rose-400",
    titleClass: "text-rose-700 dark:text-rose-300",
    defaultTitle: "Kritik",
  },
  insight: {
    icon: Sparkles,
    containerClass: "bg-purple-500/10 border-purple-500/30 text-purple-950 dark:text-purple-200",
    iconClass: "text-purple-500 dark:text-purple-400",
    titleClass: "text-purple-700 dark:text-purple-300",
    defaultTitle: "Önemli Kazanım",
  },
  success: {
    icon: CheckCircle2,
    containerClass: "bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200",
    iconClass: "text-emerald-500 dark:text-emerald-400",
    titleClass: "text-emerald-700 dark:text-emerald-300",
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
        "my-6 flex gap-3.5 rounded-2xl border p-4.5 text-sm leading-relaxed backdrop-blur-xs transition-all shadow-xs",
        config.containerClass,
        className
      )}
    >
      <div className="shrink-0 pt-0.5">
        <Icon className={cn("size-5", config.iconClass)} />
      </div>
      <div className="flex-1 space-y-1.5 overflow-hidden">
        {displayTitle && (
          <div className={cn("font-semibold tracking-tight text-sm", config.titleClass)}>
            {displayTitle}
          </div>
        )}
        <div className="text-foreground/90 dark:text-foreground/80 font-normal [&>p]:m-0 [&>p+p]:mt-2">
          {children}
        </div>
      </div>
    </div>
  );
}
