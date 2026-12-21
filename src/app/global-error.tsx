"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#080D24] text-white flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full rounded-3xl bg-white/5 border border-white/15 p-8 text-center space-y-4">
          <h1 className="text-2xl font-extrabold">Service Unavailable</h1>
          <p className="text-sm text-slate-300">
            Thriio encountered a critical error. Please reload to continue.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="h-11 px-6 rounded-full bg-[#5B3DF5] hover:bg-[#4F35E0] text-white text-sm font-semibold cursor-pointer"
          >
            Reload App
          </button>
        </div>
      </body>
    </html>
  );
}
