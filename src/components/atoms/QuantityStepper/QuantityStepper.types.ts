export type QuantityStepperProps = {
  value: number;
  onDecrease: () => void;
  onIncrease: () => void;
  min?: number;
  label?: string;
  size?: "sm" | "md";
};
