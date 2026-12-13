import { useState } from 'react';
import { Check, Copy, PenLine } from 'lucide-react';

export default function BulletRewriter({ rewrites = [] }) {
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
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-5 md:p-6">
      <div className="mb-4 flex items-center gap-2">
        <PenLine className="h-4 w-4 text-emerald-400" />
        <h3 className="text-sm font-semibold text-slate-100">Bullet-Point Rewrites</h3>
      </div>

      {rewrites.length === 0 ? (
        <p className="text-xs text-slate-500">No bullet rewrite suggestions for this resume.</p>
      ) : (
        <div className="space-y-4">
          {rewrites.map((item, idx) => {
            const isCopied = copiedIndex === idx;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-lg border border-slate-800 bg-slate-950/60"
              >
                <div className="grid grid-cols-1 divide-y divide-slate-800 md:grid-cols-2 md:divide-x md:divide-y-0">
                  {/* Before */}
                  <div className="p-4">
                    <span className="mb-2 inline-block rounded border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-400">
                      Weak Bullet (Before)
                    </span>
                    <p className="text-sm leading-relaxed text-slate-400">
                      {item.before}
                    </p>
                  </div>

                  {/* After */}
                  <div className="p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="inline-block rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                        Improved Bullet (After)
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.after, idx)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-400" />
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
                    <p className="text-sm leading-relaxed text-slate-100">
                      {item.after}
                    </p>
                  </div>
                </div>

                {item.reason && (
                  <div className="border-t border-slate-800 bg-slate-900/60 px-4 py-2.5 text-xs text-slate-400">
                    <span className="font-medium text-slate-300">Why it&apos;s stronger:</span>{' '}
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
