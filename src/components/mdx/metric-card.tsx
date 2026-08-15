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
  const isGood = status === "good";
  const isWarning = status === "warning";

  return (
    <div
      className={cn(
        "relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border/70 bg-card/60 p-4.5 backdrop-blur-xs transition-all hover:border-border hover:shadow-md dark:bg-card/40",
        className
      )}
    >
      {/* Subtle top indicator bar */}
      <div 
        className={cn(
          "absolute inset-x-0 top-0 h-1",
          isGood ? "bg-emerald-500" : isWarning ? "bg-amber-500" : "bg-rose-500"
        )} 
      />

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground tracking-tight">
          {label}
        </span>
        {improvement && (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-mono font-semibold",
              isGood
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                : isWarning
                ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
                : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20"
            )}
          >
            <TrendingUp className="size-3" />
            {improvement}
          </span>
        )}
      </div>

      {/* Before -> After visual */}
      <div className="my-3 flex items-baseline gap-2.5">
        <div className="flex items-baseline font-mono text-muted-foreground/60 line-through text-sm sm:text-base">
          {before}
        </div>
        <ArrowRight className="size-3.5 text-muted-foreground/40 shrink-0 self-center" />
        <div className="flex items-baseline font-mono text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          {after}
          {unit && <span className="ml-1 text-xs font-normal text-muted-foreground">{unit}</span>}
        </div>
      </div>

      {description && (
        <p className="text-[11px] leading-relaxed text-muted-foreground/80 mt-1">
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
    <div className={cn("my-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {children}
    </div>
  );
}
