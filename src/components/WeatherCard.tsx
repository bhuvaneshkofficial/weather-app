import {CloudSun, Droplets, MapPin, Sun, Wind} from 'lucide-react';
import {useState} from 'react';
import type {WeatherApiResponse} from '../types/weather';
import {formatRegionCountry, getMood, normalizeIconUrl} from '../utils/mood';

interface WeatherCardProps {
  data: WeatherApiResponse;
}

const SKY_HERO_IMAGE = '/src/assets/images/sky_horizon_daylight_1797762423512.jpg';

const MOOD_SURFACE: Record<string, string> = {
  hot: 'bg-[#FFF7ED] border-[#FED7AA] text-[#7C2D12]',
  cold: 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E3A8A]',
  bliss: 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]',
  humid: 'bg-[#F0F9FF] border-[#BAE6FD] text-[#0C4A6E]',
  windy: 'bg-[#F5F3FF] border-[#DDD6FE] text-[#4C1D95]',
  warm: 'bg-[#FEFCE8] border-[#FDE68A] text-[#713F12]',
  cool: 'bg-[#EEF2FF] border-[#C7D2FE] text-[#312E81]',
  mild: 'bg-[#F1F6FE] border-[#D3E3FA] text-[#1E3A5F]',
};

export function WeatherCard({data}: WeatherCardProps) {
  const [iconFailed, setIconFailed] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);

  const {location, current} = data;
  const regionCountry = formatRegionCountry(location.region, location.country);
  const roundedTemp = Math.round(current.temp_c);
  const roundedFeelsLike = Math.round(current.feelslike_c);
  const mood = getMood(current.temp_c, current.humidity, current.wind_kph);
  const iconUrl = normalizeIconUrl(current.condition?.icon);

  return (
    <article
      aria-label={`Current weather in ${location.name}`}
      className="animate-panel-enter w-full rounded-[28px] overflow-hidden bg-white border border-[#D4E2F4] shadow-[0_24px_60px_-24px_rgba(30,64,175,0.2)] flex flex-col"
    >
      {/* Top Daylight Sky Banner */}
      <div className="relative overflow-hidden px-6 sm:px-8 pt-7 pb-8 bg-gradient-to-br from-[#EAF3FF] via-[#DCEBFF] to-[#C8E0FD]">
        {!bgFailed && (
          <img
            src={SKY_HERO_IMAGE}
            alt=""
            aria-hidden="true"
            onError={() => setBgFailed(true)}
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-bottom opacity-85 select-none"
          />
        )}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/55 via-white/25 to-[#E6F1FE]/55"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-7">
          {/* Location & Condition Icon Row */}
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-1.5 text-[#1E3A5F]">
                <MapPin className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-[#0B1E3A] truncate">
                  {location.name}
                </h2>
              </div>
              {regionCountry && (
                <p className="text-sm font-medium text-[#355073] pl-5.5 truncate">
                  {regionCountry}
                </p>
              )}
              <p className="font-[family-name:var(--font-mono)] text-[11px] sm:text-xs text-[#4A6588] pl-5.5 tabular-nums pt-0.5">
                Local time: {location.localtime}
              </p>
            </div>

            <div className="shrink-0 w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-2xl bg-white/75 backdrop-blur-md border border-white/90 shadow-[0_10px_24px_-10px_rgba(30,64,175,0.22)] flex items-center justify-center">
              {iconUrl && !iconFailed ? (
                <img
                  src={iconUrl}
                  alt={current.condition?.text || 'Weather condition'}
                  referrerPolicy="no-referrer"
                  onError={() => setIconFailed(true)}
                  className="w-13 h-13 sm:w-15 sm:h-15 object-contain"
                />
              ) : (
                <CloudSun className="w-9 h-9 text-[#2563EB]" aria-hidden="true" />
              )}
            </div>
          </div>

          {/* Primary Temperature & Condition Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-2">
            <div className="flex items-start">
              <span className="font-[family-name:var(--font-display)] text-6xl sm:text-[78px] font-bold leading-none tracking-[-0.045em] text-[#081A36] tabular-nums">
                {roundedTemp}
              </span>
              <span className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-[#2563EB] mt-1.5 ml-0.5">
                °C
              </span>
            </div>

            <div className="sm:text-right space-y-0.5">
              <p className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-semibold text-[#0F2647]">
                {current.condition?.text}
              </p>
              <p className="text-sm font-medium text-[#3D587C] tabular-nums">
                Feels like {roundedFeelsLike}°C
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Clean White Surface: Mood Verdict + 3 Stat Metrics */}
      <div className="px-6 sm:px-8 py-6 sm:py-7 space-y-6 bg-white">
        {/* Weather Mood Verdict */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 px-4 py-3.5 rounded-2xl border ${
            MOOD_SURFACE[mood.tone] || MOOD_SURFACE.mild
          }`}
        >
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-lg leading-none select-none" role="img" aria-label={mood.label}>
              {mood.emoji}
            </span>
            <span className="font-[family-name:var(--font-display)] text-sm font-bold whitespace-nowrap">
              {mood.label}
            </span>
          </div>
          <span className="hidden sm:inline opacity-35" aria-hidden="true">
            ·
          </span>
          <p className="text-sm opacity-90 leading-snug">{mood.advice}</p>
        </div>

        {/* 3-Column Metrics */}
        <div className="grid grid-cols-3 pt-1 divide-x divide-[#E3ECF7]">
          <div className="pr-3 sm:pr-5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#5A7292]">
              <Droplets className="w-3.5 h-3.5 text-[#3B82F6] shrink-0" aria-hidden="true" />
              <span>Humidity</span>
            </div>
            <p className="font-[family-name:var(--font-mono)] text-xl sm:text-2xl font-semibold text-[#0F1F38] tabular-nums">
              {current.humidity}
              <span className="text-sm font-normal text-[#6B82A1] ml-0.5">%</span>
            </p>
          </div>

          <div className="px-3 sm:px-5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#5A7292]">
              <Wind className="w-3.5 h-3.5 text-[#3B82F6] shrink-0" aria-hidden="true" />
              <span>Wind</span>
            </div>
            <p className="font-[family-name:var(--font-mono)] text-xl sm:text-2xl font-semibold text-[#0F1F38] tabular-nums">
              {current.wind_kph}
              <span className="text-xs sm:text-sm font-normal text-[#6B82A1] ml-1">kph</span>
            </p>
          </div>

          <div className="pl-3 sm:pl-5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#5A7292]">
              <Sun className="w-3.5 h-3.5 text-[#3B82F6] shrink-0" aria-hidden="true" />
              <span>UV Index</span>
            </div>
            <p className="font-[family-name:var(--font-mono)] text-xl sm:text-2xl font-semibold text-[#0F1F38] tabular-nums">
              {current.uv}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
