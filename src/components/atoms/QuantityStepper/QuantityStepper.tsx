import { Minus, Plus } from "lucide-react";
import type { QuantityStepperProps } from "./QuantityStepper.types";

export function QuantityStepper({
  value,
  onDecrease,
  onIncrease,
  min = 1,
  label = "Quantity",
  size = "md",
}: QuantityStepperProps) {
  const isAtMinimum = value <= min;
  const dimensions = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const iconSize = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <div
      aria-label={`${label}: ${value}`}
      className="inline-flex items-center rounded-control border border-light bg-white p-1 transition-colors hover:border-brand/40"
      role="group"
    >
      <button
        type="button"
        onClick={onDecrease}
        disabled={isAtMinimum}
        aria-label={`Decrease ${label.toLowerCase()}`}
        title={isAtMinimum ? `Minimum ${min}` : `Decrease ${label.toLowerCase()}`}
        className={`${dimensions} inline-flex shrink-0 items-center justify-center rounded-control text-steel transition-all hover:bg-ice hover:text-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-1 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent`}
      >
        <Minus className={iconSize} strokeWidth={1.8} />
      </button>
      <output
        aria-live="polite"
        className={`${size === "sm" ? "w-8 text-xs" : "w-10 text-sm"} text-center font-semibold tabular-nums text-deep`}
      >
        {value}
      </output>
      <button
        type="button"
        onClick={onIncrease}
        aria-label={`Increase ${label.toLowerCase()}`}
        title={`Increase ${label.toLowerCase()}`}
        className={`${dimensions} inline-flex shrink-0 items-center justify-center rounded-control bg-ice/70 text-brand transition-all hover:bg-brand hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-1 active:scale-95`}
      >
        <Plus className={iconSize} strokeWidth={1.8} />
      </button>
    </div>
  );
}
