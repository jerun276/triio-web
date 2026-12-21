export default function Loading() {
  return (
    <div className="min-h-screen bg-[#080D24] text-slate-200 flex flex-col items-center justify-center gap-4">
      <div className="w-10 h-10 rounded-full border-4 border-white/15 border-t-[#7C5CFC] animate-spin" />
      <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
        Loading Thriio...
      </p>
    </div>
  );
}
