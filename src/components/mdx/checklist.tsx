import React from "react";
import { CheckCircle2, Circle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChecklistProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

interface ChecklistItemProps {
  status?: "done" | "todo" | "critical";
  children: React.ReactNode;
  className?: string;
}

export function Checklist({ title, children, className }: ChecklistProps) {
  return (
    <div
      className={cn(
        "my-6 overflow-hidden rounded-2xl border border-border/80 bg-card/40 p-5 shadow-xs backdrop-blur-xs",
        className
      )}
    >
      {title && (
        <div className="mb-4 text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground border-b border-border/50 pb-2">
          {title}
        </div>
      )}
      <ul className="space-y-2.5 m-0! p-0! list-none">{children}</ul>
    </div>
  );
}

export function ChecklistItem({
  status = "done",
  children,
  className,
}: ChecklistItemProps) {
  return (
    <li
      className={cn(
        "flex items-start gap-3 text-sm text-foreground/90 leading-normal m-0!",
        className
      )}
    >
      <div className="shrink-0 pt-0.5">
        {status === "done" && (
          <CheckCircle2 className="size-4.5 text-emerald-500" />
        )}
        {status === "todo" && (
          <Circle className="size-4.5 text-muted-foreground/40" />
        )}
        {status === "critical" && (
          <AlertCircle className="size-4.5 text-amber-500" />
        )}
      </div>
      <div className="flex-1 [&>p]:m-0">{children}</div>
    </li>
  );
}
