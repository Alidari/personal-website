"use client";

import { useEffect, useState } from "react";

export default function ReadingProgress() {
  const [completion, setCompletion] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight) {
        setCompletion(
          Number((window.scrollY / scrollHeight).toFixed(3)) * 100
        );
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div
      className="fixed top-0 left-0 right-0 h-[3px] bg-primary z-50 origin-left transition-transform duration-100 ease-out pointer-events-none"
      style={{
        transform: `scaleX(${completion / 100})`,
      }}
      aria-hidden="true"
    />
  );
}
