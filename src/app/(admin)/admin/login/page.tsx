"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { loginAction } from "@/app/actions/auth-actions";
import { Terminal, Shield, Lock, User, AlertCircle, Loader2 } from "lucide-react";

export default function LoginPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen w-full flex items-center justify-center bg-radial from-slate-900 via-slate-950 to-black p-4 relative overflow-hidden font-sans">
        <Loader2 className="size-8 animate-spin text-primary" />
      </main>
    }>
      <Login />
    </Suspense>
  );
}

function Login() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") || "/admin";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await loginAction({ username, password });
      if (res.success) {
        router.push(from);
        router.refresh();
      } else {
        setError(res.error || "Invalid username or password.");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-black p-4 relative overflow-hidden font-sans select-none">
      {/* Decorative premium visual elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px] h-[500px] bg-primary/5 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff01_1px,transparent_1px),linear-gradient(to_bottom,#ffffff01_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

      <div className="w-full max-w-[420px] relative z-10 animate-fade-in">
        {/* Sleek Shadcn Auth Container */}
        <div className="bg-zinc-900/30 backdrop-blur-2xl border border-zinc-800/80 shadow-[0_0_50px_-12px_rgba(0,0,0,0.8)] rounded-3xl p-8 sm:p-10 transition-all duration-500 hover:border-zinc-700/50">
          
          <div className="flex flex-col items-center mb-8">
            <div className="size-11 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4 shadow-inner">
              <Shield className="size-5 text-zinc-100" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-100 sm:text-2xl text-center">
              Welcome back
            </h1>
            <p className="text-xs text-zinc-400 mt-1.5 text-center font-medium leading-relaxed">
              Enter your credentials to access the admin workspace
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-200 px-4 py-3 rounded-2xl flex items-center gap-2.5 text-xs animate-shake">
                <AlertCircle className="size-4 shrink-0 text-rose-400" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-1" htmlFor="username">
                Username
              </label>
              <div className="relative">
                <input
                  id="username"
                  type="text"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                  className="w-full bg-zinc-950/80 border border-zinc-800/80 rounded-2xl px-4 py-3 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 transition-all duration-200 disabled:opacity-50 font-medium"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-1" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="w-full bg-zinc-950/80 border border-zinc-800/80 rounded-2xl px-4 py-3 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-400 focus:border-zinc-400 transition-all duration-200 disabled:opacity-50 font-mono"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-zinc-50 hover:bg-zinc-200 text-zinc-950 font-semibold rounded-2xl py-3 px-4 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-400/40 text-xs shadow-md shadow-black/30"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin text-zinc-950" />
                  Verifying...
                </>
              ) : (
                <>
                  Sign In
                  <Terminal className="size-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Footer security badge */}
          <div className="flex items-center justify-center gap-1.5 mt-8 text-[10px] text-zinc-500 font-medium">
            <Lock className="size-3 text-zinc-600" />
            <span>Encrypted security portal</span>
          </div>

        </div>
      </div>
    </main>
  );
}
