import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#080D24] text-white flex flex-col items-center justify-center p-6">
      <div className="max-w-lg w-full text-center space-y-6">
        <Link href="/" className="inline-flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/triio-logo-dark.svg"
            alt="Thriio"
            className="h-10 w-auto object-contain"
          />
        </Link>

        <div className="space-y-2">
          <p className="text-6xl sm:text-7xl font-extrabold bg-gradient-to-r from-[#8B7BFF] via-[#7C5CFC] to-[#11B7A3] bg-clip-text text-transparent">
            404
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Page Not Found
          </h1>
          <p className="text-sm sm:text-base text-slate-300">
            The part or page you&apos;re looking for may have been moved,
            removed, or is temporarily unavailable.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="h-11 px-6 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] hover:brightness-110 text-white text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">home</span>
            Back to Home
          </Link>
          <Link
            href="/browse"
            className="h-11 px-6 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 text-white text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">search</span>
            Browse Parts
          </Link>
          <Link
            href="/contact"
            className="h-11 px-6 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 text-white text-sm font-semibold inline-flex items-center gap-1.5"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
