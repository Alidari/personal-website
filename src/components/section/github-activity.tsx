"use client";

import { GitHubCalendar } from "react-github-calendar";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function GitHubActivity() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="flex min-h-0 flex-col gap-y-4">
      <h2 className="text-xl font-bold">GitHub Activity</h2>
      <div className="w-full flex justify-center [&_svg]:w-full [&_svg]:h-auto">
        <GitHubCalendar
          username="Alidari"
          colorScheme={resolvedTheme === "dark" ? "dark" : "light"}
        />
      </div>
    </div>
  );
}
