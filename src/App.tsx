import {useCallback, useEffect, useRef, useState} from 'react';
import {Header} from './components/Header';
import {JsonInspector} from './components/JsonInspector';
import {SearchControls} from './components/SearchControls';
import {WeatherCard} from './components/WeatherCard';
import type {WeatherApiResponse} from './types/weather';

type FetchStatus = 'idle' | 'loading' | 'success' | 'error';

const DEFAULT_CITY = 'Mumbai';

function isValidWeatherPayload(payload: unknown): payload is WeatherApiResponse {
  return Boolean(
    payload &&
      typeof payload === 'object' &&
      'location' in payload &&
      'current' in payload &&
      payload.location &&
      typeof payload.location === 'object' &&
      payload.current &&
      typeof payload.current === 'object',
  );
}

export default function App() {
  const [query, setQuery] = useState(DEFAULT_CITY);
  const [activeCity, setActiveCity] = useState<string | null>(DEFAULT_CITY);
  const [status, setStatus] = useState<FetchStatus>('loading');
  const [loadingCity, setLoadingCity] = useState(DEFAULT_CITY);
  const [weatherData, setWeatherData] = useState<WeatherApiResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const abortRef = useRef<AbortController | null>(null);
  const requestSeqRef = useRef(0);

  const fetchWeather = useCallback(async (cityInput: string) => {
    const trimmed = cityInput.trim();
    if (!trimmed) {
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const seq = ++requestSeqRef.current;

    // Every new fetch hides the previous card and JSON immediately.
    setStatus('loading');
    setLoadingCity(trimmed);
    setWeatherData(null);
    setErrorMessage('');

    try {
      const response = await fetch(`/api/weather?q=${encodeURIComponent(trimmed)}`, {
        method: 'GET',
        headers: {Accept: 'application/json'},
        signal: controller.signal,
      });

      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        if (seq === requestSeqRef.current) {
          setStatus('error');
          setErrorMessage('Network error — could not reach the weather service.');
        }
        return;
      }

      if (seq !== requestSeqRef.current) {
        return;
      }

      if (!response.ok || (payload && typeof payload === 'object' && 'error' in payload)) {
        const apiMessage =
          payload &&
          typeof payload === 'object' &&
          'error' in payload &&
          payload.error &&
          typeof payload.error === 'object' &&
          'message' in payload.error &&
          typeof payload.error.message === 'string' &&
          payload.error.message.trim().length > 0
            ? payload.error.message.trim()
            : 'No matching location found.';
        setStatus('error');
        setErrorMessage(apiMessage);
        return;
      }

      if (!isValidWeatherPayload(payload)) {
        setStatus('error');
        setErrorMessage('Network error — could not reach the weather service.');
        return;
      }

      setWeatherData(payload);
      setStatus('success');
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      if (seq === requestSeqRef.current) {
        setStatus('error');
        setErrorMessage('Network error — could not reach the weather service.');
      }
    }
  }, []);

  useEffect(() => {
    void fetchWeather(DEFAULT_CITY);
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchWeather]);

  function handleSearchSubmit() {
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }
    setActiveCity(null);
    void fetchWeather(trimmed);
  }

  function handleSelectCity(city: string) {
    setQuery(city);
    setActiveCity(city);
    void fetchWeather(city);
  }

  return (
    <div className="min-h-screen w-full flex flex-col">
      <div className="w-full max-w-[1140px] mx-auto px-5 sm:px-8 flex-1 flex flex-col">
        <Header />

        <main className="flex-1 flex flex-col pt-4 pb-12 sm:pt-6 sm:pb-16 space-y-7 sm:space-y-9">
          {/* Hero Intro */}
          <section className="max-w-2xl space-y-2">
            <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-[-0.035em] leading-[1.12] text-[#0B1B33] text-balance">
              Weather right now,{' '}
              <span className="azure-gradient-text">clear at a glance.</span>
            </h1>
            <p className="text-[15px] sm:text-base text-[#52698A]">
              Search any city or pick one below for instant conditions and the live API payload.
            </p>
          </section>

          {/* Search & Popular City Chips */}
          <SearchControls
            query={query}
            activeCity={activeCity}
            isLoading={status === 'loading'}
            onQueryChange={setQuery}
            onSubmit={handleSearchSubmit}
            onSelectCity={handleSelectCity}
          />

          {/* Status / Modern 2-Column Split */}
          <div className="w-full">
            {status === 'loading' && (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-col items-center justify-center gap-3.5 py-20 px-6 rounded-[28px] border border-[#D4E2F4] bg-white/80 backdrop-blur-sm shadow-[0_18px_48px_-24px_rgba(30,64,175,0.16)]"
              >
                <div
                  className="w-9 h-9 rounded-full border-[2.5px] border-[#DBEAFE] border-t-[#2563EB] animate-azure-spin"
                  aria-hidden="true"
                />
                <p className="text-sm sm:text-[15px] text-[#4B6384]">
                  Fetching weather for{' '}
                  <span className="font-semibold text-[#1D4ED8]">{loadingCity}</span>…
                </p>
              </div>
            )}

            {status === 'error' && (
              <div
                role="alert"
                className="py-6 px-6 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] text-center"
              >
                <p className="text-sm sm:text-[15px] font-medium text-[#B91C1C]">
                  {errorMessage}
                </p>
              </div>
            )}

            {status === 'success' && weatherData && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7">
                  <WeatherCard
                    key={`${weatherData.location.name}-${weatherData.location.localtime}`}
                    data={weatherData}
                  />
                </div>
                <div className="lg:col-span-5">
                  <JsonInspector data={weatherData} />
                </div>
              </div>
            )}
          </div>
        </main>

        <footer className="py-7 border-t border-[#DAE6F5] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-[13px] text-[#5B7292]">
          <p className="font-[family-name:var(--font-display)] font-semibold text-[#2E486B]">
            lookup
          </p>
          <p>
            Powered by{' '}
            <a
              href="https://www.weatherapi.com/"
              target="_blank"
              rel="noreferrer noopener"
              className="text-[#1D4ED8] hover:text-[#1E40AF] underline underline-offset-4 decoration-[#BFDBFE] hover:decoration-[#2563EB] transition-colors"
            >
              WeatherAPI.com
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
