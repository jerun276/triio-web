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
}

export function AuthModal({ open, onClose, onAuthenticated }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#022457]/75 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Buyer account"
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#011B43] text-white border-b border-slate-700">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#8270F5] text-[20px]">
              person
            </span>
            <span className="font-label-caps text-xs uppercase tracking-wider">
              {mode === "login" ? "Buyer Sign In" : "Create Buyer Account"}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex gap-2 bg-slate-100 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`flex-1 py-2 rounded-md font-label-caps text-xs uppercase tracking-wider cursor-pointer ${
                mode === "login"
                  ? "bg-white text-[#022457] font-bold shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`flex-1 py-2 rounded-md font-label-caps text-xs uppercase tracking-wider cursor-pointer ${
                mode === "register"
                  ? "bg-white text-[#022457] font-bold shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Register
            </button>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              setError(null);
              try {
                const res = await fetch("/api/auth/login", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    email: "demo@thriio-parts.fr",
                    password: "demo-password",
                  }),
                });
                const data = await res.json().catch(() => ({}));
                if (res.ok && data.user) {
                  onAuthenticated(data.user);
                  onClose();
                } else {
                  setError(data.error || "Demo sign-in failed");
                }
              } finally {
                setLoading(false);
              }
            }}
            className="w-full h-10 rounded-lg border border-[#11B7A3] bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps text-[11px] uppercase tracking-wider font-semibold transition-colors cursor-pointer"
          >
            Quick Demo Sign-In (Buyer + Seller Access)
          </button>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block font-label-caps text-[11px] uppercase tracking-wider text-slate-600 mb-1"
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
              className="w-full h-11 px-3.5 border border-slate-300 rounded-lg text-sm text-[#022457] focus:outline-none focus:border-[#8270F5]"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block font-label-caps text-[11px] uppercase tracking-wider text-slate-600 mb-1"
            >
              Password {mode === "register" && "(min 10 chars)"}
            </label>
            <input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              required
              minLength={mode === "register" ? 10 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••"
              className="w-full h-11 px-3.5 border border-slate-300 rounded-lg text-sm text-[#022457] focus:outline-none focus:border-[#8270F5]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-[#8270F5] hover:bg-blue-600 disabled:opacity-60 text-white font-label-caps text-xs uppercase tracking-wider font-semibold rounded-lg transition-colors cursor-pointer"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign In"
                : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
