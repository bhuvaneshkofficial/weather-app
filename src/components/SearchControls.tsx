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
    <section aria-label="City search" className="w-full space-y-4">
      <form
        onSubmit={handleFormSubmit}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 p-2 rounded-[20px] bg-white/95 backdrop-blur-sm border border-[#D4E2F4] shadow-[0_14px_36px_-18px_rgba(30,64,175,0.22)]"
      >
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#6B84A6] pointer-events-none absolute left-4 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Enter a city name..."
            autoComplete="off"
            aria-label="City name"
            className="w-full h-11 sm:h-12 pl-11 pr-4 rounded-xl bg-transparent text-[#0F1F38] placeholder:text-[#7D94B2] focus:outline-none text-[15px]"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="h-11 sm:h-12 px-7 rounded-[14px] bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.985] text-white font-[family-name:var(--font-display)] font-semibold text-sm tracking-[-0.01em] cursor-pointer transition-all duration-150 disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap shrink-0 shadow-[0_8px_18px_-6px_rgba(37,99,235,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/45 focus-visible:ring-offset-2"
        >
          Search
        </button>
      </form>

      <div
        role="group"
        aria-label="Popular cities"
        className="flex flex-wrap items-center gap-2"
      >
        {POPULAR_CITIES.map((city) => {
          const isActive = activeCity === city;
          return (
            <button
              key={city}
              type="button"
              onClick={() => onSelectCity(city)}
              aria-pressed={isActive}
              className={`h-9 px-3.5 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 ${
                isActive
                  ? 'bg-[#2563EB] text-white border border-[#2563EB] shadow-[0_6px_14px_-4px_rgba(37,99,235,0.45)]'
                  : 'bg-white/80 text-[#354E70] border border-[#D4E2F4] hover:border-[#93B8EA] hover:bg-white hover:text-[#0F2A54]'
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
