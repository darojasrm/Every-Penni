import { Coins } from "lucide-react";

export default function Logo({ size = "md", showName = true }) {
  const box = size === "lg" ? "w-11 h-11 rounded-xl" : "w-8 h-8 rounded-lg";
  const icon = size === "lg" ? 24 : 18;
  const text = size === "lg" ? "text-2xl" : "text-[17px]";

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`${box} bg-brand-600 text-white flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <Coins size={icon} strokeWidth={2} />
      </div>
      {showName && (
        <span className={`${text} whitespace-nowrap font-semibold tracking-tight text-stone-900 dark:text-white`}>
          Every Penni
        </span>
      )}
    </div>
  );
}
