import { useId, useState } from "react";

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onCommit: (value: number) => void;
  testId: string;
};

/**
 * Number input that edits a draft and commits a clamped value on blur or Enter.
 * An empty or invalid draft reverts to the current value, so NaN is never stored.
 */
export function NumberField({
  label,
  value,
  min,
  max,
  step,
  onCommit,
  testId,
}: Props) {
  const inputId = useId();
  const [draft, setDraft] = useState<string | null>(null);

  function commit() {
    if (draft === null) return;
    const parsed = Number(draft);
    if (draft.trim() !== "" && Number.isFinite(parsed)) {
      onCommit(Math.round(Math.min(max, Math.max(min, parsed))));
    }
    setDraft(null);
  }

  return (
    <div data-testid={`${testId}-field`}>
      <label htmlFor={inputId} className="block text-white/80 mb-1">
        {label}
      </label>
      <input
        id={inputId}
        type="number"
        inputMode="numeric"
        value={draft ?? String(value)}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
        }}
        min={min}
        max={max}
        step={step}
        className="w-full px-3 py-2 bg-white/10 border-2 border-white/20 rounded-lg text-white focus:outline-hidden focus:ring-2 focus:ring-white/50"
        data-testid={testId}
      />
    </div>
  );
}
