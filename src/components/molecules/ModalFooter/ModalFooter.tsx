import type { ReactNode } from "react";

/** Shared sizing for every modal/drawer action so widths and heights stay consistent. */
export const modalButtonBase =
  "inline-flex h-12 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-control px-5 text-xs font-semibold uppercase tracking-caps transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60";

export const modalPrimaryButtonClass = `${modalButtonBase} bg-brand text-white hover:bg-deep`;

export const modalSecondaryButtonClass = `${modalButtonBase} border border-light bg-white text-deep hover:bg-ice`;

interface ModalFooterProps {
  children: ReactNode;
}

/** Pinned footer for modal actions. One button fills the row; several share it equally. */
export function ModalFooter({ children }: ModalFooterProps) {
  return (
    <div className="flex shrink-0 items-center gap-3 border-t border-light bg-white px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
      {children}
    </div>
  );
}
