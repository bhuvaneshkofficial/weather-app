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
      <div className="w-full max-w-[920px] mx-auto px-5 sm:px-8 flex-1 flex flex-col">
        <Header />

        <main className="flex-1 flex flex-col py-10 sm:py-14 space-y-8 sm:space-y-10">
          {/* Tagline / Hero Lead */}
          <section className="text-center sm:text-left space-y-2.5 max-w-2xl">
            <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.03em] leading-[1.15] text-[#FAFAFC] text-balance">
              Check the sky’s{' '}
              <span className="gold-purple-text">credit score</span> before you step out.
            </h1>
          </section>

          {/* Search Input & 10 Popular City Chips */}
          <SearchControls
            query={query}
            activeCity={activeCity}
            isLoading={status === 'loading'}
            onQueryChange={setQuery}
            onSubmit={handleSearchSubmit}
            onSelectCity={handleSelectCity}
          />

          {/* Status / Card / JSON Area */}
          <div className="w-full space-y-6">
            {status === 'loading' && (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-col items-center justify-center gap-4 py-16 px-6 rounded-[28px] border border-white/[0.07] bg-[#0F0F15]/75"
              >
                <div
                  className="w-9 h-9 rounded-full border-2 border-[#D4AF37]/20 border-t-[#E5BE57] animate-gold-spin"
                  aria-hidden="true"
                />
                <p className="text-sm sm:text-[15px] text-[#C4C4CE]">
                  Fetching weather for{' '}
                  <span className="font-semibold text-[#F5DC8E]">{loadingCity}</span>…
                </p>
              </div>
            )}

            {status === 'error' && (
              <div
                role="alert"
                className="py-6 px-6 rounded-2xl border border-[#EF4444]/25 bg-[#EF4444]/[0.07] text-center"
              >
                <p className="text-sm sm:text-[15px] font-medium text-[#FCA5A5]">
                  {errorMessage}
                </p>
              </div>
            )}

            {status === 'success' && weatherData && (
              <>
                <WeatherCard key={`${weatherData.location.name}-${weatherData.location.localtime}`} data={weatherData} />
                <JsonInspector data={weatherData} />
              </>
            )}
          </div>
        </main>

        <footer className="py-8 border-t border-white/[0.06] text-center">
          <p className="text-xs sm:text-[13px] text-[#8A8A96]">
            Powered by{' '}
            <a
              href="https://www.weatherapi.com/"
              target="_blank"
              rel="noreferrer noopener"
              className="text-[#C8C8D4] hover:text-[#F3D77F] underline underline-offset-4 decoration-white/20 hover:decoration-[#D4AF37]/60 transition-colors"
            >
              WeatherAPI.com
            </a>{' '}
            · Not a real credit score, just vibes.
          </p>
        </footer>
      </div>
    </div>
  );
}
