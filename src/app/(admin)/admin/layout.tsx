"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logoutAction } from "@/app/actions/auth-actions";
import { 
  LayoutDashboard, 
  BookOpen, 
  Briefcase, 
  FolderGit2, 
  Wrench, 
  LogOut, 
  User, 
  Terminal, 
  ShieldAlert,
  Loader2,
  Mail
} from "lucide-react";
import { useState } from "react";

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const menuItems = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Blog Posts", href: "/admin/blogs", icon: BookOpen },
    { name: "Projects", href: "/admin/projects", icon: FolderGit2 },
    { name: "Experiences", href: "/admin/experiences", icon: Briefcase },
    { name: "Skills", href: "/admin/skills", icon: Wrench },
    { name: "Subscribers", href: "/admin/subscribers", icon: Mail },
  ];

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const res = await logoutAction();
      if (res.success) {
        router.push("/admin/login");
        router.refresh();
      }
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  // Skip layout wrapper on login page
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex font-sans relative overflow-hidden select-none">
      {/* Premium ambient backdrop glow mesh */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[160px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] rounded-full bg-zinc-700/5 blur-[160px] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff01_1px,transparent_1px),linear-gradient(to_bottom,#ffffff01_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      {/* Modern Dashboard Sidebar */}
      <aside className="w-64 bg-zinc-900/20 backdrop-blur-2xl border-r border-zinc-900 flex flex-col shrink-0 z-20 relative">
        {/* Workspace Brand Header */}
        <div className="h-14 px-6 border-b border-zinc-900 flex items-center gap-3">
          <div className="size-6.5 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-inner">
            <Terminal className="size-3.5 text-zinc-100" />
          </div>
          <div>
            <span className="font-bold tracking-tight text-xs text-zinc-100">personal-panel</span>
            <span className="text-[9px] text-zinc-500 block font-mono">v2.1.0 • admin</span>
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 group cursor-pointer ${
                  isActive 
                    ? "bg-zinc-900 border border-zinc-800 text-zinc-50 shadow-md shadow-black/40" 
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/40"
                }`}
              >
                <Icon className={`size-3.5 transition-transform duration-200 group-hover:scale-[1.03] ${isActive ? "text-zinc-50" : "text-zinc-500 group-hover:text-zinc-100"}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* User Account Info and Logout */}
        <div className="p-3 border-t border-zinc-900 bg-zinc-950/20">
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-zinc-900/30 border border-zinc-900/50 mb-1.5">
            <div className="size-7.5 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-inner">
              <User className="size-3.5 text-zinc-400" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-zinc-200 truncate leading-none">Ali Dari</p>
              <p className="text-[8px] text-zinc-500 truncate mt-1 leading-none font-mono">admin@alidari.dev</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-400/90 hover:bg-rose-500/10 hover:text-rose-300 transition-all duration-200 disabled:opacity-50 cursor-pointer text-left focus:outline-none"
          >
            {loggingOut ? (
              <Loader2 className="size-3.5 animate-spin shrink-0 text-rose-400" />
            ) : (
              <LogOut className="size-3.5 shrink-0" />
            )}
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto relative z-10">
        
        {/* Workspace Top Header */}
        <header className="h-14 px-8 border-b border-zinc-900 flex items-center justify-between bg-zinc-950/40 backdrop-blur-md sticky top-0 z-10">
          <h2 className="text-xs font-extrabold text-zinc-300 capitalize tracking-wider font-mono">
            {pathname === "/admin" ? "dashboard" : pathname.split("/").pop()?.replace("-", " ")}
          </h2>
          
          <div className="flex items-center gap-4">
            <Link
              href="/"
              target="_blank"
              className="text-[10px] font-bold text-zinc-400 hover:text-zinc-100 px-3 py-1.5 border border-zinc-800 rounded-xl transition-all duration-200 cursor-pointer bg-zinc-900/30"
            >
              View Site
            </Link>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/5 border border-cyan-500/10 text-cyan-400 text-[8px] font-bold tracking-widest uppercase font-mono shadow-sm">
              <span className="size-1.5 rounded-full bg-cyan-500 animate-pulse inline-block" />
              AI COMPILER
            </div>
          </div>
        </header>

        {/* Content Frame */}
        <main className="flex-1 p-8 max-w-7xl w-full mx-auto animate-fade-in scrollbar-thin">
          {children}
        </main>

      </div>
    </div>
  );
}
