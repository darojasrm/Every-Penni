import { inputClass } from "./form";

// Number input with a "$" in front, for amounts in dollars and cents.
export default function MoneyInput({
  id,
  value,
  onChange,
  autoFocus = false,
  large = false,
  placeholder = "0.00",
}) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-stone-400">
        $
      </span>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min="0"
        step="0.01"
        autoFocus={autoFocus}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass} pl-7 tabular-nums ${large ? "text-lg font-medium" : ""}`}
      />
    </div>
  );
}
