import { CheckCircle2, X } from "lucide-react";
import { ModalFooter } from "@/components/molecules/ModalFooter";

export function FormSuccess({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <>
      <div className="flex min-h-full flex-1 flex-col items-center justify-center px-6 py-12 text-center sm:px-10">
      <CheckCircle2 className="h-12 w-12 text-emerald-600" aria-hidden="true" />
      <h2 className="mt-5 font-serif text-2xl font-light text-deep">Request Received</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-steel">{message}</p>
      </div>
      <ModalFooter>
        <button type="button" onClick={onClose} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-control bg-brand px-5 text-xs font-semibold uppercase tracking-caps text-white transition-colors hover:bg-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          <X className="h-4 w-4" aria-hidden="true" />
          Close
        </button>
      </ModalFooter>
    </>
  );
}
