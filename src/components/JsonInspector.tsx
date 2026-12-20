import {Check, Copy} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import type {WeatherApiResponse} from '../types/weather';

interface JsonInspectorProps {
  data: WeatherApiResponse;
}

type JsonTab = 'formatted' | 'raw';

/**
 * Safely renders light-theme syntax-highlighted JSON as React nodes
 * without dangerouslySetInnerHTML.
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
        parts.push({text: json.slice(lastIndex, match.index), cls: 'text-[#64748B]'});
      }
      const value = match[0];
      let cls = 'text-[#0369A1]'; // numbers
      if (value.startsWith('"')) {
        cls = value.endsWith(':') ? 'text-[#1D4ED8] font-medium' : 'text-[#047857]';
      } else if (value === 'true' || value === 'false') {
        cls = 'text-[#B45309]';
      } else if (value === 'null') {
        cls = 'text-[#64748B] italic';
      }
      parts.push({text: value, cls});
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < json.length) {
      parts.push({text: json.slice(lastIndex), cls: 'text-[#64748B]'});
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
      className="animate-panel-enter w-full rounded-[28px] bg-white border border-[#D4E2F4] shadow-[0_24px_60px_-24px_rgba(30,64,175,0.16)] overflow-hidden flex flex-col"
    >
      <div className="px-5 pt-5 pb-3.5 border-b border-[#E6EEF8] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-[#0F1F38]">
            API response
          </h3>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 ${
              copied
                ? 'border-[#86EFAC] bg-[#ECFDF5] text-[#047857]'
                : 'border-[#D4E2F4] bg-[#F5F9FF] text-[#1E3A5F] hover:border-[#93B8EA] hover:bg-[#EAF3FF]'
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
          role="tablist"
          aria-label="JSON view format"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EEF4FC] border border-[#DCE8F7]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'formatted'}
            onClick={() => setActiveTab('formatted')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 ${
              activeTab === 'formatted'
                ? 'bg-white text-[#1D4ED8] shadow-[0_2px_6px_-2px_rgba(30,64,175,0.2)]'
                : 'text-[#556B89] hover:text-[#0F1F38]'
            }`}
          >
            Formatted JSON
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'raw'}
            onClick={() => setActiveTab('raw')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40 ${
              activeTab === 'raw'
                ? 'bg-white text-[#1D4ED8] shadow-[0_2px_6px_-2px_rgba(30,64,175,0.2)]'
                : 'text-[#556B89] hover:text-[#0F1F38]'
            }`}
          >
            Raw JSON
          </button>
        </div>
      </div>

      <div
        role="tabpanel"
        className="json-scroll max-h-[320px] flex-1 overflow-auto p-4 sm:p-5 bg-[#F6FAFF] font-[family-name:var(--font-mono)] text-xs leading-relaxed"
      >
        {activeTab === 'formatted' ? (
          <pre className="m-0 whitespace-pre">
            <code>
              <HighlightedJson json={formattedJson} />
            </code>
          </pre>
        ) : (
          <pre className="m-0 whitespace-pre-wrap break-all text-[#1E3A5F]">
            <code>{rawJson}</code>
          </pre>
        )}
      </div>
    </section>
  );
}
