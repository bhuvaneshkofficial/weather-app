import {Check, Copy} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import type {WeatherApiResponse} from '../types/weather';

interface JsonInspectorProps {
  data: WeatherApiResponse;
}

type JsonTab = 'formatted' | 'raw';

/**
 * Safely renders syntax-highlighted JSON lines as React nodes
 * without using dangerouslySetInnerHTML.
 */
function HighlightedJson({json}: {json: string}) {
  const tokens = useMemo(() => {
    const regex =
      /("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g;
    const parts: Array<{text: string; cls: string}> = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null = null;

    while ((match = regex.exec(json)) !== null) {
      if (match.index > lastIndex) {
        parts.push({text: json.slice(lastIndex, match.index), cls: 'text-[#8E8E9B]'});
      }
      const value = match[0];
      let cls = 'text-[#F3D77F]'; // numbers
      if (value.startsWith('"')) {
        cls = value.endsWith(':') ? 'text-[#C4B5FD]' : 'text-[#86EFAC]';
      } else if (value === 'true' || value === 'false') {
        cls = 'text-[#FDBA74]';
      } else if (value === 'null') {
        cls = 'text-[#94A3B8]';
      }
      parts.push({text: value, cls});
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < json.length) {
      parts.push({text: json.slice(lastIndex), cls: 'text-[#8E8E9B]'});
    }

    return parts;
  }, [json]);

  return (
    <>
      {tokens.map((tok, i) => (
        <span key={i} className={tok.cls}>
          {tok.text}
        </span>
      ))}
    </>
  );
}

export function JsonInspector({data}: JsonInspectorProps) {
  const [activeTab, setActiveTab] = useState<JsonTab>('formatted');
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  const formattedJson = useMemo(() => JSON.stringify(data, null, 2), [data]);
  const rawJson = useMemo(() => JSON.stringify(data), [data]);
  const currentContent = activeTab === 'formatted' ? formattedJson : rawJson;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(currentContent);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = currentContent;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, 1200);
  }

  return (
    <section
      aria-label="API response payload"
      className="animate-card-enter w-full rounded-2xl bg-[#0D0D13] border border-white/[0.08] overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-white/[0.07] bg-[#12121A]/75">
        <div
          role="tablist"
          aria-label="JSON view format"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/35 border border-white/[0.06]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'formatted'}
            onClick={() => setActiveTab('formatted')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/50 ${
              activeTab === 'formatted'
                ? 'bg-[#D4AF37]/18 text-[#F5DC8E]'
                : 'text-[#9A9AA6] hover:text-[#F5F5F7]'
            }`}
          >
            Formatted JSON
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'raw'}
            onClick={() => setActiveTab('raw')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/50 ${
              activeTab === 'raw'
                ? 'bg-[#D4AF37]/18 text-[#F5DC8E]'
                : 'text-[#9A9AA6] hover:text-[#F5F5F7]'
            }`}
          >
            Raw JSON
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/50 ${
            copied
              ? 'border-[#34D399]/50 bg-[#34D399]/15 text-[#6EE7B7]'
              : 'border-white/[0.1] bg-white/[0.04] text-[#D8D8E0] hover:border-[#D4AF37]/45 hover:text-[#F5DC8E]'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              Copy
            </>
          )}
        </button>
      </div>

      <div
        role="tabpanel"
        className="json-scroll max-h-[320px] overflow-auto p-4 sm:p-5 font-[family-name:var(--font-mono)] text-xs leading-relaxed"
      >
        {activeTab === 'formatted' ? (
          <pre className="m-0 whitespace-pre">
            <code>
              <HighlightedJson json={formattedJson} />
            </code>
          </pre>
        ) : (
          <pre className="m-0 whitespace-pre-wrap break-all text-[#C8C8D4]">
            <code>{rawJson}</code>
          </pre>
        )}
      </div>
    </section>
  );
}
