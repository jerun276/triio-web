"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#080D24] text-white flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-3xl bg-white/5 border border-white/15 backdrop-blur-xl p-8 text-center space-y-5 shadow-2xl">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center">
          <span className="material-symbols-outlined text-[36px]">
            error_outline
          </span>
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight">
            Something went wrong
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            An unexpected error occurred while loading this page. Please try
            again or return to the storefront.
          </p>
          {error.digest && (
            <p className="text-[11px] font-mono text-slate-500">
              Ref: {error.digest}
            </p>
          )}
        </div>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="flex-1 h-11 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] hover:brightness-110 text-white text-sm font-semibold cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="flex-1 h-11 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 text-white text-sm font-semibold inline-flex items-center justify-center"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
