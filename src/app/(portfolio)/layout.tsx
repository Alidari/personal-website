import Navbar from "@/components/navbar";
import { FlickeringGrid } from "@/components/magicui/flickering-grid";
import Image from "next/image";

export default function PortfolioLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      {/* Background Fixed Silhouette Logo */}
      <div className="fixed inset-0 pointer-events-none select-none z-0 flex items-center justify-center overflow-hidden">
        <div className="relative w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] opacity-[0.04] dark:opacity-[0.02] grayscale blur-[2px] invert dark:invert-0 transition-all duration-300">
          <Image
            src="/logo.png"
            alt="Background Logo Silhouette"
            fill
            className="object-contain"
            priority
          />
        </div>
      </div>

      <div className="absolute inset-0 top-0 left-0 right-0 h-[100px] overflow-hidden z-0">
        <FlickeringGrid
          className="h-full w-full"
          squareSize={2}
          gridGap={2}
          style={{
            maskImage: "linear-gradient(to bottom, black, transparent)",
            WebkitMaskImage: "linear-gradient(to bottom, black, transparent)",
          }}
        />
      </div>
      <div className="relative z-10 max-w-5xl mx-auto py-12 pb-24 sm:py-24 px-4 sm:px-6 lg:px-8">
        {children}
      </div>
      <Navbar />
    </>
  );
}
