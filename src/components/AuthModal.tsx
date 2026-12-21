"use client";

import { useState, type FormEvent } from "react";

export interface AuthUser {
  id: string;
  email: string;
  role: string;
  sellerId?: string;
}

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (user: AuthUser) => void;
  initialMode?: "login" | "register";
}

export function AuthModal({
  open,
  onClose,
  onAuthenticated,
  initialMode = "login",
}: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Authentication failed");
        return;
      }
      onAuthenticated(data.user);
      setPassword("");
      onClose();
    } catch {
      setError("Network error while contacting authentication service.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Buyer account"
    >
      <div
        className="relative w-full max-w-[420px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient liquid glow refracting behind the frosted glass card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 w-44 h-44 rounded-full bg-[#8270F5]/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -left-10 w-44 h-44 rounded-full bg-[#11B7A3]/30 blur-3xl"
        />

        <div className="relative rounded-3xl bg-zinc-950/80 backdrop-blur-2xl border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_24px_60px_rgba(0,0,0,0.75)] px-7 py-7 text-white overflow-hidden">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-5 right-5 w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>

          {/* Centered minimal Sign In / Join tabs */}
          <div className="flex items-center justify-center gap-6 mb-7">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`relative pb-2 text-2xl font-semibold tracking-tight transition-colors cursor-pointer ${
                mode === "login"
                  ? "text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              Sign In
              {mode === "login" && (
                <span className="absolute left-1/2 -translate-x-1/2 bottom-0 h-[2.5px] w-7 rounded-full bg-gradient-to-r from-[#8270F5] to-[#11B7A3]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`relative pb-2 text-2xl font-semibold tracking-tight transition-colors cursor-pointer ${
                mode === "register"
                  ? "text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              Join
              {mode === "register" && (
                <span className="absolute left-1/2 -translate-x-1/2 bottom-0 h-[2.5px] w-7 rounded-full bg-gradient-to-r from-[#8270F5] to-[#11B7A3]" />
              )}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">error</span>
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs text-zinc-400 mb-1.5"
              >
                Email
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="buyer@example.com"
                className="w-full h-11 px-3.5 rounded-xl bg-white/[0.06] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8270F5] focus:bg-white/[0.09] transition-all"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs text-zinc-400 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  required
                  minLength={mode === "register" ? 10 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === "register" ? "At least 10 symbols..." : "••••••••••"
                  }
                  className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-white/[0.06] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8270F5] focus:bg-white/[0.09] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="liquid-glass-btn-primary w-full h-11 disabled:opacity-60 text-white font-label-caps text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                {loading
                  ? "Please wait..."
                  : mode === "login"
                    ? "Sign In"
                    : "Join"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
