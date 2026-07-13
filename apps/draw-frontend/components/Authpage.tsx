"use client";

import { HTTP_BACKEND } from "@/config";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { Layers } from "lucide-react";

export function AuthPage({ isSignin }: { isSignin: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async () => {
    setError(null);
    if (!email || !password || (!isSignin && !name)) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);

    try {
      if (isSignin) {
        const res = await fetch(`${HTTP_BACKEND}/signin`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: email, password }),
        });
        const data = await res.json();
        if (data.token) {
          localStorage.setItem("token", data.token);
          router.push("/dashboard");
        } else {
          setError(data.message || "Sign in failed. Check your credentials.");
        }
      } else {
        const res = await fetch(`${HTTP_BACKEND}/signup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: email, password, name }),
        });
        const data = await res.json();
        if (data.userId) {
          router.push("/signin");
        } else {
          setError(data.message || "Sign up failed.");
        }
      }
    } catch {
      setError("Network error. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-800 font-sans flex items-center justify-center p-4 overflow-hidden relative">
      {/* Organic Background Mesh */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-[100%] bg-rose-200/40 blur-[100px] mix-blend-multiply animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-[100%] bg-teal-100/50 blur-[120px] mix-blend-multiply animate-pulse" style={{ animationDelay: "2s" }} />
        <div className="absolute top-[20%] left-[20%] w-[60%] h-[60%] rounded-[100%] bg-purple-200/40 blur-[130px] mix-blend-multiply animate-pulse" style={{ animationDelay: "4s" }} />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo / Brand */}
        <div className="text-center mb-10 flex flex-col items-center">
          <div className="w-14 h-14 rounded-2xl bg-white shadow-sm border border-white/60 flex items-center justify-center text-slate-700 mb-6">
            <Layers size={28} strokeWidth={1.5} />
          </div>
          <h1 className="text-3xl font-medium tracking-tight text-slate-800">
            {isSignin ? "Welcome back" : "Enter the studio"}
          </h1>
          <p className="text-slate-500 mt-3 font-light">
            {isSignin
              ? "Sign in to access your tranquil workspaces."
              : "Join thousands of creators drawing effortlessly."}
          </p>
        </div>

        {/* Glassmorphism Card */}
        <div className="bg-white/40 backdrop-blur-3xl border border-white/80 rounded-[2rem] p-10 shadow-[0_20px_60px_rgba(0,0,0,0.03)]">
          <div className="flex flex-col gap-5">
            {/* Name field (sign up only) */}
            {!isSignin && (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-slate-600 ml-1">Full Name</label>
                <input
                  type="text"
                  placeholder="Sofia Reed"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-white/60 backdrop-blur-md border border-white/80 rounded-2xl px-5 py-3.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-all shadow-sm"
                />
              </div>
            )}

            {/* Email */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-slate-600 ml-1">Email</label>
              <input
                type="email"
                placeholder="sofia@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                className="bg-white/60 backdrop-blur-md border border-white/80 rounded-2xl px-5 py-3.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-all shadow-sm"
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-slate-600 ml-1">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                className="bg-white/60 backdrop-blur-md border border-white/80 rounded-2xl px-5 py-3.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-all shadow-sm"
              />
            </div>

            {/* Error */}
            {error && (
              <p className="text-rose-500 text-sm bg-rose-50/50 border border-rose-200 rounded-xl px-5 py-3 mt-1">
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="mt-4 w-full bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-white font-medium py-4 rounded-2xl transition-all shadow-lg shadow-slate-800/10 flex items-center justify-center gap-2 hover:-translate-y-0.5 active:translate-y-0"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : isSignin ? (
                "Sign In"
              ) : (
                "Create Account"
              )}
            </button>

            {/* Toggle link */}
            <p className="text-center text-slate-500 text-sm mt-4 font-light">
              {isSignin ? "Don't have an account? " : "Already have an account? "}
              <Link
                href={isSignin ? "/signup" : "/signin"}
                className="text-slate-800 hover:text-slate-600 transition font-medium underline decoration-slate-300 underline-offset-4"
              >
                {isSignin ? "Sign up" : "Sign in"}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}