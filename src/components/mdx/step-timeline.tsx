import React from "react";
import { cn } from "@/lib/utils";

interface StepsProps {
  children: React.ReactNode;
  className?: string;
}

interface StepProps {
  number?: number | string;
  title: string;
  badge?: string;
  children: React.ReactNode;
  className?: string;
}

export function Steps({ children, className }: StepsProps) {
  return (
    <div className={cn("my-8 ml-3 border-l-2 border-border/60 pl-6 space-y-8", className)}>
      {children}
    </div>
  );
}

export function Step({
  number,
  title,
  badge,
  children,
  className,
}: StepProps) {
  return (
    <div className={cn("relative group", className)}>
      {/* Node / Number Circle */}
      <div className="absolute -left-[37px] top-0 flex size-7.5 items-center justify-center rounded-full border-2 border-border bg-background text-xs font-mono font-bold text-foreground shadow-xs group-hover:border-primary group-hover:text-primary transition-colors">
        {number ?? "•"}
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h3 className="text-base sm:text-lg font-bold text-foreground tracking-tight m-0!">
            {title}
          </h3>
          {badge && (
            <span className="rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-mono font-semibold text-primary">
              {badge}
            </span>
          )}
        </div>

        <div className="text-sm leading-relaxed text-muted-foreground/90 font-normal [&>p]:m-0 [&>p+p]:mt-3">
          {children}
        </div>
      </div>
    </div>
  );
}
