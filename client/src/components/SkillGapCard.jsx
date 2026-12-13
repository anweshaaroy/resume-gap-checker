import { useState } from 'react';
import { Check, CheckCircle2, Copy, XCircle } from 'lucide-react';

export default function SkillGapCard({ matchedSkills = [], missingKeywords = [] }) {
  const [copiedKey, setCopiedKey] = useState(null);

  async function handleCopy(text, key) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* Matched Skills */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-100">Matched Skills</h3>
          </div>
          <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold tabular-nums text-emerald-400">
            {matchedSkills.length}
          </span>
        </div>

        {matchedSkills.length === 0 ? (
          <p className="text-xs text-slate-500">No direct keyword matches detected.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {matchedSkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Missing Keywords */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <XCircle className="h-4 w-4 text-rose-400" />
            <h3 className="text-sm font-semibold text-slate-100">Missing Keywords</h3>
            <span className="rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-xs font-semibold tabular-nums text-rose-400">
              {missingKeywords.length}
            </span>
          </div>

          {missingKeywords.length > 0 && (
            <button
              type="button"
              onClick={() => handleCopy(missingKeywords.join(', '), '__all__')}
              className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
            >
              {copiedKey === '__all__' ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy All
                </>
              )}
            </button>
          )}
        </div>

        {missingKeywords.length === 0 ? (
          <p className="text-xs text-emerald-400">
            Great coverage — no critical JD keywords are missing.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {missingKeywords.map((keyword) => {
              const isCopied = copiedKey === keyword;
              return (
                <button
                  key={keyword}
                  type="button"
                  onClick={() => handleCopy(keyword, keyword)}
                  title="Click to copy keyword"
                  className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-300 transition hover:border-rose-400/60 hover:bg-rose-500/20"
                >
                  <span>{keyword}</span>
                  {isCopied ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3 opacity-60" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
