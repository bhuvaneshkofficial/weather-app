import {CloudSun} from 'lucide-react';
import {useState} from 'react';
import type {WeatherApiResponse} from '../types/weather';
import {formatRegionCountry, getMood, normalizeIconUrl} from '../utils/mood';

interface WeatherCardProps {
  data: WeatherApiResponse;
}

const CARD_TEXTURE_URL = '/src/assets/images/obsidian_card_texture_1797761977501.jpg';

const MOOD_ACCENT: Record<string, string> = {
  hot: 'from-[#F97316]/16 via-[#D4AF37]/8 to-transparent border-[#F97316]/25',
  cold: 'from-[#38BDF8]/16 via-[#8B5CF6]/8 to-transparent border-[#38BDF8]/25',
  bliss: 'from-[#D4AF37]/16 via-[#10B981]/8 to-transparent border-[#D4AF37]/30',
  humid: 'from-[#60A5FA]/14 via-[#8B5CF6]/10 to-transparent border-[#60A5FA]/25',
  windy: 'from-[#A78BFA]/16 via-[#94A3B8]/8 to-transparent border-[#A78BFA]/25',
  warm: 'from-[#FBBF24]/16 via-[#D4AF37]/8 to-transparent border-[#FBBF24]/25',
  cool: 'from-[#818CF8]/15 via-[#38BDF8]/8 to-transparent border-[#818CF8]/25',
  mild: 'from-[#D4AF37]/12 via-[#A78BFA]/8 to-transparent border-white/[0.12]',
};

export function WeatherCard({data}: WeatherCardProps) {
  const [iconFailed, setIconFailed] = useState(false);
  const [textureFailed, setTextureFailed] = useState(false);

  const {location, current} = data;
  const regionCountry = formatRegionCountry(location.region, location.country);
  const roundedTemp = Math.round(current.temp_c);
  const roundedFeelsLike = Math.round(current.feelslike_c);
  const mood = getMood(current.temp_c, current.humidity, current.wind_kph);
  const iconUrl = normalizeIconUrl(current.condition?.icon);

  return (
    <article
      aria-label={`Current weather in ${location.name}`}
      className="animate-card-enter relative w-full rounded-[28px] overflow-hidden border border-white/[0.12] bg-[#101016] shadow-[0_32px_80px_-20px_rgba(0,0,0,0.85),0_0_0_1px_rgba(212,175,55,0.08)]"
    >
      {/* Subtle top metallic edge highlight */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F3D77F]/60 to-transparent z-20"
        aria-hidden="true"
      />

      {/* Generated brushed obsidian titanium texture cropped seamlessly */}
      {!textureFailed && (
        <img
          src={CARD_TEXTURE_URL}
          alt=""
          aria-hidden="true"
          onError={() => setTextureFailed(true)}
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center scale-[1.38] opacity-35 mix-blend-lighten select-none"
        />
      )}

      {/* Atmospheric scrim ensuring effortless WCAG AA legibility */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#14141C]/82 via-[#0F0F16]/88 to-[#120E1D]/92"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#D4AF37]/[0.1] blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 -left-24 w-72 h-72 rounded-full bg-[#8B5CF6]/[0.1] blur-3xl"
        aria-hidden="true"
      />

      {/* Card Inner Content */}
      <div className="relative z-10 p-6 sm:p-9 lg:p-10 space-y-8">
        {/* Top Row: Location + Condition Icon */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-3 mb-3">
              {/* Minimal brushed-gold credit card chip emblem */}
              <svg
                width="34"
                height="24"
                viewBox="0 0 34 24"
                fill="none"
                aria-hidden="true"
                className="opacity-85 shrink-0"
              >
                <rect
                  x="0.75"
                  y="0.75"
                  width="32.5"
                  height="22.5"
                  rx="4.25"
                  fill="url(#chipGold)"
                  fillOpacity="0.18"
                  stroke="url(#chipGold)"
                  strokeWidth="1.2"
                />
                <path
                  d="M0.75 8.5H11M0.75 15.5H11M23 8.5H33.25M23 15.5H33.25M11 0.75V23.25M23 0.75V23.25M11 12H23"
                  stroke="url(#chipGold)"
                  strokeOpacity="0.7"
                  strokeWidth="1"
                />
                <defs>
                  <linearGradient id="chipGold" x1="0" y1="0" x2="34" y2="24" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#F5DC8E" />
                    <stop offset="0.55" stopColor="#D4AF37" />
                    <stop offset="1" stopColor="#8E6C18" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.22em] text-[#D4AF37]/80 uppercase">
                SKY CARD
              </span>
            </div>

            <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold tracking-tight text-[#FAFAFC] truncate">
              {location.name}
            </h2>
            {regionCountry && (
              <p className="text-sm sm:text-[15px] text-[#A8A8B3] truncate">
                {regionCountry}
              </p>
            )}
            <p className="font-[family-name:var(--font-mono)] text-xs text-[#8E8E9B] tabular-nums pt-0.5">
              Local time: {location.localtime}
            </p>
          </div>

          <div className="shrink-0 flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
            {iconUrl && !iconFailed ? (
              <img
                src={iconUrl}
                alt={current.condition?.text || 'Weather condition'}
                referrerPolicy="no-referrer"
                onError={() => setIconFailed(true)}
                className="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-[0_6px_16px_rgba(0,0,0,0.45)]"
              />
            ) : (
              <CloudSun className="w-9 h-9 text-[#E5BE57]" aria-hidden="true" />
            )}
          </div>
        </div>

        {/* Center Hero Temperature & Condition */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-baseline gap-1.5">
            <span className="font-[family-name:var(--font-display)] text-6xl sm:text-7xl lg:text-[84px] font-bold leading-none tracking-[-0.04em] text-[#FFFFFF] tabular-nums">
              {roundedTemp}°
            </span>
            <span className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-[#D4AF37]">
              C
            </span>
          </div>

          <div className="sm:text-right space-y-1">
            <p className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-semibold text-[#F0F0F4]">
              {current.condition?.text}
            </p>
            <p className="text-sm text-[#A1A1AE] tabular-nums">
              Feels like {roundedFeelsLike}°C
            </p>
          </div>
        </div>

        {/* Weather Mood Verdict Strip */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5 px-4 sm:px-5 py-3.5 rounded-2xl bg-gradient-to-r border ${
            MOOD_ACCENT[mood.tone] || MOOD_ACCENT.mild
          }`}
        >
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-xl leading-none select-none" role="img" aria-label={mood.label}>
              {mood.emoji}
            </span>
            <span className="font-[family-name:var(--font-display)] text-sm font-bold text-[#FAFAFC] whitespace-nowrap">
              {mood.label}
            </span>
          </div>
          <span className="hidden sm:inline text-white/25" aria-hidden="true">
            ·
          </span>
          <p className="text-sm text-[#CFCFD8] leading-snug">{mood.advice}</p>
        </div>

        {/* Bottom 3-Column Stat Row (clean hairline dividers, no nested box soup) */}
        <div className="grid grid-cols-3 pt-6 border-t border-white/[0.08] divide-x divide-white/[0.08]">
          <div className="pr-4 sm:pr-6">
            <p className="text-xs font-medium text-[#8E8E9B] mb-1.5">Humidity</p>
            <p className="font-[family-name:var(--font-mono)] text-xl sm:text-2xl font-semibold text-[#F5F5F7] tabular-nums">
              {current.humidity}
              <span className="text-sm font-normal text-[#A1A1AE] ml-0.5">%</span>
            </p>
          </div>

          <div className="px-4 sm:px-6">
            <p className="text-xs font-medium text-[#8E8E9B] mb-1.5">Wind</p>
            <p className="font-[family-name:var(--font-mono)] text-xl sm:text-2xl font-semibold text-[#F5F5F7] tabular-nums">
              {current.wind_kph}
              <span className="text-xs sm:text-sm font-normal text-[#A1A1AE] ml-1">kph</span>
            </p>
          </div>

          <div className="pl-4 sm:pl-6">
            <p className="text-xs font-medium text-[#8E8E9B] mb-1.5">UV Index</p>
            <p className="font-[family-name:var(--font-mono)] text-xl sm:text-2xl font-semibold text-[#F5F5F7] tabular-nums">
              {current.uv}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
