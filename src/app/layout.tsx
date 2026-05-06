import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ali | Full-Stack Software Engineer",
  description: "Personal website of Ali, a Computer Engineer and Full-Stack Developer specializing in AI, Web, and DevOps.",
  keywords: ["Ali", "Software Engineer", "Full-Stack", "Next.js", "AI", "Laravel", "Orwion CRM", "Alanya"],
  authors: [{ name: "Ali" }],
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
