import { ButtonHTMLAttributes } from "react";

type Variant = "panel" | "square" | "squareDark";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  testId: string;
};

const VARIANT_CLASSES: Record<Variant, string> = {
  panel:
    "w-full py-3 px-4 glass rounded-lg text-white/80 hover:text-white font-medium hover:bg-white/10 transition-colors flex items-center justify-center gap-2",
  square:
    "w-12 h-12 glass rounded-lg flex items-center justify-center text-white font-bold hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg select-none",
  squareDark:
    "w-12 h-12 glass-dark rounded-lg flex items-center justify-center text-white font-bold hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg select-none",
};

export function GlassButton({
  variant = "panel",
  testId,
  className = "",
  type = "button",
  ...rest
}: Props) {
  return (
    <button
      type={type}
      className={`${VARIANT_CLASSES[variant]} ${className}`}
      data-testid={testId}
      {...rest}
    />
  );
}
