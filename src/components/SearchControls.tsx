import {Search} from 'lucide-react';
import type {FormEvent} from 'react';
import {POPULAR_CITIES} from '../types/weather';

interface SearchControlsProps {
  query: string;
  activeCity: string | null;
  isLoading: boolean;
  onQueryChange: (value: string) => void;
  onSubmit: () => void;
  onSelectCity: (city: string) => void;
}

export function SearchControls({
  query,
  activeCity,
  isLoading,
  onQueryChange,
  onSubmit,
  onSelectCity,
}: SearchControlsProps) {
  function handleFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSubmit();
  }

  return (
    <section aria-label="City search" className="w-full space-y-5">
      <form
        onSubmit={handleFormSubmit}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
      >
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#8E8E99] pointer-events-none absolute left-4 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Enter a city name..."
            autoComplete="off"
            aria-label="City name"
            className="w-full h-12 sm:h-13 pl-11 pr-4 rounded-2xl bg-[#111117]/95 text-[#F5F5F7] placeholder:text-[#6E6E78] border border-white/[0.1] focus:border-[#D4AF37]/70 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 transition-all duration-150 text-[15px]"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="gold-button h-12 sm:h-13 px-7 rounded-2xl text-[#0A0A0E] font-[family-name:var(--font-display)] font-bold text-sm tracking-wide cursor-pointer transition-all duration-150 active:scale-[0.985] disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap shrink-0 shadow-[0_8px_24px_rgba(212,175,55,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D77F]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08080C]"
        >
          Search
        </button>
      </form>

      <div
        role="group"
        aria-label="Popular cities"
        className="flex flex-wrap items-center justify-center sm:justify-start gap-2"
      >
        {POPULAR_CITIES.map((city) => {
          const isActive = activeCity === city;
          return (
            <button
              key={city}
              type="button"
              onClick={() => onSelectCity(city)}
              aria-pressed={isActive}
              className={`h-9 px-3.5 rounded-xl text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/50 ${
                isActive
                  ? 'bg-[#D4AF37]/[0.14] text-[#F5DC8E] border border-[#D4AF37]/60 shadow-[0_0_20px_rgba(212,175,55,0.12)]'
                  : 'bg-[#121218]/90 text-[#B4B4BE] border border-white/[0.08] hover:border-white/[0.2] hover:text-[#F5F5F7] hover:bg-[#191922]'
              }`}
            >
              {city}
            </button>
          );
        })}
      </div>
    </section>
  );
}
