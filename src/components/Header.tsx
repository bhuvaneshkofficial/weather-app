import {CloudSun} from 'lucide-react';

export function Header() {
  return (
    <header className="w-full flex items-center justify-between gap-4 py-6">
      <div className="flex items-center gap-2.5 shrink-0">
        <div
          className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] flex items-center justify-center shadow-[0_6px_18px_-4px_rgba(37,99,235,0.45)] shrink-0"
          aria-hidden="true"
        >
          <CloudSun className="w-5 h-5 text-white" strokeWidth={2.1} />
        </div>
        <span className="font-[family-name:var(--font-display)] text-[22px] font-bold tracking-[-0.03em] text-[#0F1F38] whitespace-nowrap shrink-0">
          lookup
        </span>
      </div>

      <span className="text-xs font-medium text-[#4D6485] whitespace-nowrap shrink-0">
        Live weather
      </span>
    </header>
  );
}
