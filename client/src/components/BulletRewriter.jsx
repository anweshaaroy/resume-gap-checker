import { useState } from 'react';
import { Check, Copy, PenLine } from 'lucide-react';

const METRIC_RE = /(\b\d+(?:\.\d+)?%|\b\d+\+|\b\d+x\b|\$\d+(?:[.,]\d+)?[KMBkmb]?)/g;

function renderHighlightedBullet(text) {
  if (!text) return null;
  const parts = String(text).split(METRIC_RE);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark
        key={idx}
        className="rounded bg-[#FFF1EB] px-1 py-0.5 font-semibold text-[#9A3412]"
      >
        {part}
      </mark>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

export default function BulletRewriter({ rewrites = [], highlighted = false }) {
  const [copiedIndex, setCopiedIndex] = useState(null);

  async function handleCopy(text, index) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <section
      id="bullet-rewriter-section"
      className={`rounded-xl border bg-white p-5 shadow-[0_1px_3px_rgba(28,25,23,0.04)] transition duration-300 md:p-6 ${
        highlighted
          ? 'border-[#C2410C] ring-2 ring-[#C2410C]/30'
          : 'border-[#E7E1D8]'
      }`}
    >
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <PenLine className="h-4 w-4 text-[#C2410C] sm:h-5 sm:w-5" />
            <h3 className="text-base font-semibold text-stone-900">Bullet-Point Rewrites</h3>
          </div>
          <p className="mt-0.5 text-xs text-stone-500">
            Tip: Replace sample metrics with your actual verified numbers before sending.
          </p>
        </div>

        {rewrites.length > 0 && (
          <button
            type="button"
            onClick={() =>
              handleCopy(
                rewrites.map((item) => `• ${item.after}`).join('\n'),
                '__all__'
              )
            }
            className="no-print inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#D8D0C4] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:border-stone-400 hover:bg-white"
          >
            {copiedIndex === '__all__' ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#4D7C0F]" />
                Copied All
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy All
              </>
            )}
          </button>
        )}
      </div>

      {rewrites.length === 0 ? (
        <p className="text-xs text-stone-500">No bullet rewrite suggestions for this resume.</p>
      ) : (
        <div className="space-y-4">
          {rewrites.map((item, idx) => {
            const isCopied = copiedIndex === idx;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-lg border border-[#E7E1D8] bg-[#FAF8F4]"
              >
                <div className="grid grid-cols-1 divide-y divide-[#E7E1D8] md:grid-cols-2 md:divide-x md:divide-y-0">
                  {/* Before */}
                  <div className="bg-[#FDF9FA] p-4">
                    <span className="mb-2 inline-block rounded border border-[#F3C8D1] bg-[#FDF2F4] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#9F1239]">
                      Weak Bullet (Before)
                    </span>
                    <p className="text-sm leading-relaxed text-stone-600">
                      {item.before}
                    </p>
                  </div>

                  {/* After */}
                  <div className="bg-white p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="inline-block rounded border border-[#D7E2C2] bg-[#F3F6EC] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#3F6212]">
                        Improved Bullet (After)
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.after, idx)}
                        className="inline-flex items-center gap-1 rounded-md border border-[#D8D0C4] bg-[#FAF8F4] px-2 py-1 text-[11px] font-medium text-stone-700 transition hover:border-stone-400 hover:bg-white"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-[#4D7C0F]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-sm font-medium leading-relaxed text-stone-900">
                      {renderHighlightedBullet(item.after)}
                    </p>
                  </div>
                </div>

                {item.reason && (
                  <div className="border-t border-[#E7E1D8] bg-[#F6F3EE] px-4 py-2.5 text-[13px] text-stone-600 sm:text-sm">
                    <span className="font-semibold text-stone-800">Why it&apos;s stronger:</span>{' '}
                    {item.reason}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
