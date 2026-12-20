export function Header() {
  return (
    <header className="w-full flex items-center justify-between gap-4 py-6 border-b border-white/[0.06]">
      <div className="flex items-center gap-3 shrink-0">
        <div
          className="gold-purple-tile w-10 h-10 rounded-xl flex items-center justify-center shadow-[0_6px_24px_rgba(139,92,246,0.28)] shrink-0"
          aria-hidden="true"
        >
          <span className="text-xl leading-none select-none" role="img" aria-label="Cloud">
            ☁️
          </span>
        </div>
        <div className="flex items-baseline gap-0.5 font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight whitespace-nowrap shrink-0">
          <span className="text-[#F5F5F7]">SKY</span>
          <span className="text-[#E5BE57]">CRED</span>
        </div>
      </div>

      <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold tracking-[0.12em] uppercase text-[#F3D77F] border border-[#D4AF37]/30 bg-[#D4AF37]/[0.07] whitespace-nowrap shrink-0">
        LIVE WEATHER
      </span>
    </header>
  );
}
