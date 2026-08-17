import React from "react";
import { ArrowRight, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  before: string | number;
  after: string | number;
  unit?: string;
  improvement?: string;
  status?: "good" | "warning" | "bad";
  description?: string;
  className?: string;
}

export function MetricCard({
  label,
  before,
  after,
  unit,
  improvement,
  status = "good",
  description,
  className,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        "relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card/50 p-4.5 sm:p-5 backdrop-blur-xs transition-all hover:border-border hover:shadow-sm dark:bg-card/30",
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold text-foreground/90 tracking-tight leading-tight">
          {label}
        </span>
        {improvement && (
          <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-mono font-medium shrink-0 whitespace-nowrap bg-muted/80 text-foreground/80 border border-border/70">
            <TrendingUp className="size-3 shrink-0 opacity-70" />
            {improvement}
          </span>
        )}
      </div>

      {/* Before -> After visual */}
      <div className="my-3.5 flex items-baseline gap-2 flex-wrap sm:flex-nowrap">
        <div className="flex items-baseline font-mono text-muted-foreground/50 line-through text-sm sm:text-base shrink-0">
          {before}
        </div>
        <ArrowRight className="size-3.5 text-muted-foreground/40 shrink-0 self-center" />
        <div className="flex items-baseline font-mono text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          {after}
          {unit && <span className="ml-1 text-xs font-normal text-muted-foreground font-sans">{unit}</span>}
        </div>
      </div>

      {description && (
        <p className="text-[11px] sm:text-xs leading-relaxed text-muted-foreground mt-1">
          {description}
        </p>
      )}
    </div>
  );
}

export function MetricGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("my-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 w-full", className)}>
      {children}
    </div>
  );
}
