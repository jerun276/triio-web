"use client";

export interface ToastState {
  message: string;
  type?: "success" | "error" | "info";
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastProps {
  toast: ToastState | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const tone =
    toast.type === "error"
      ? "bg-rose-600 text-white border-rose-500"
      : toast.type === "info"
        ? "bg-[#080D24] text-white border-white/15"
        : "bg-[#080D24] text-white border-[#11B7A3]/50";

  const icon =
    toast.type === "error"
      ? "error"
      : toast.type === "info"
        ? "info"
        : "check_circle";

  const iconColor =
    toast.type === "error"
      ? "text-white"
      : toast.type === "info"
        ? "text-[#8270F5]"
        : "text-[#11B7A3]";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[120] max-w-sm w-[calc(100vw-2.5rem)]"
    >
      <div
        className={`rounded-2xl border shadow-[0_14px_40px_rgba(8,13,36,0.35)] px-4 py-3 flex items-center gap-3 ${tone}`}
      >
        <span className={`material-symbols-outlined text-[20px] shrink-0 ${iconColor}`}>
          {icon}
        </span>
        <p className="text-xs sm:text-sm font-medium flex-1 leading-snug">
          {toast.message}
        </p>
        {toast.actionLabel && toast.onAction && (
          <button
            type="button"
            onClick={() => {
              toast.onAction?.();
              onDismiss();
            }}
            className="text-xs font-bold text-[#8B7BFF] hover:text-white underline shrink-0 cursor-pointer"
          >
            {toast.actionLabel}
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="text-slate-400 hover:text-white shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>
    </div>
  );
}
